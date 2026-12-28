import { connection, NextRequest, NextResponse } from "next/server";
import { findOrderByCodeAndWhatsapp } from "@/lib/orders";
import {
  findOrderByCodeAndIntakeToken,
  saveOrderIntakeData,
} from "@/lib/orderIntakeServer";
import {
  createEmptyIntakeData,
  normalizeIntakeStatus,
  sanitizeOrderIntakeData,
} from "@/lib/orderIntake";
import { getRecommendedLayout, sanitizeFeatures, sanitizeLayoutId } from "@/lib/orderPresets";
import { rateLimit } from "@/lib/rate-limit";
import { isSameOrigin } from "@/lib/session";

function serializeOrderForIntake(order: NonNullable<Awaited<ReturnType<typeof findOrderByCodeAndIntakeToken>>>) {
  const fitur = sanitizeFeatures(order.fitur, order.kategori);
  const layoutId = sanitizeLayoutId(
    order.layout_id,
    getRecommendedLayout(order.kategori, fitur)
  );
  const baseEmpty = createEmptyIntakeData({
    judul_acara: order.judul_acara,
    tanggal_acara: order.tanggal_acara,
    nama_pemesan: order.nama_pemesan,
  });
  const stored = order.intake_data
    ? sanitizeOrderIntakeData(order.intake_data)
    : baseEmpty;

  return {
    kode_pesanan: order.kode_pesanan,
    kategori: order.kategori,
    tema_id: order.tema_id,
    nama_tema: order.nama_tema,
    nama_pemesan: order.nama_pemesan,
    judul_acara: order.judul_acara || "",
    tanggal_acara: order.tanggal_acara || "",
    fitur,
    layout_id: layoutId,
    status: order.status,
    intake_status: normalizeIntakeStatus(order.intake_status),
    intake_updated_at: order.intake_updated_at || null,
    intake_data: {
      ...baseEmpty,
      ...stored,
      judul_acara: stored.judul_acara || baseEmpty.judul_acara,
      tanggal_acara: stored.tanggal_acara || baseEmpty.tanggal_acara,
      nama_utama: stored.nama_utama || baseEmpty.nama_utama,
      nama_orang_tua: stored.nama_orang_tua || baseEmpty.nama_orang_tua,
    },
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ kode: string }> }
) {
  await connection();
  try {
    const { kode } = await params;
    const token = req.nextUrl.searchParams.get("token")?.trim() || "";
    if (!kode || !token) {
      return NextResponse.json(
        { error: "Tautan formulir tidak lengkap. Gunakan tautan resmi dari halaman pesanan atau verifikasi dengan nomor WhatsApp." },
        { status: 401 }
      );
    }

    const order = await findOrderByCodeAndIntakeToken(decodeURIComponent(kode), token);
    if (!order) {
      return NextResponse.json(
        { error: "Tautan formulir tidak valid atau pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      order: serializeOrderForIntake(order),
    });
  } catch (error) {
    console.error("GET /api/orders/[kode]/intake error:", error);
    return NextResponse.json(
      { error: "Gagal memuat formulir data pesanan." },
      { status: 500 }
    );
  }
}

/**
 * Verifikasi fallback dengan Nomor WhatsApp bila pembeli membuka /lengkapi/[kode]
 * tanpa parameter ?token=... di URL.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ kode: string }> }
) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`intake-verify:${ip}`, 12, 15 * 60 * 1000))) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan verifikasi. Tunggu beberapa menit lalu coba lagi." },
        { status: 429 }
      );
    }

    const { kode } = await params;
    const body = await req.json().catch(() => null);
    const whatsapp = typeof body?.whatsapp === "string" ? body.whatsapp.trim() : "";

    if (!whatsapp || whatsapp.replace(/[^0-9]/g, "").length < 8) {
      return NextResponse.json(
        { error: "Masukkan nomor WhatsApp yang digunakan saat memesan." },
        { status: 400 }
      );
    }

    const order = await findOrderByCodeAndWhatsapp(decodeURIComponent(kode), whatsapp);
    if (!order || !order.intake_token) {
      return NextResponse.json(
        { error: "Kode pesanan atau nomor WhatsApp tidak cocok. Periksa kembali data Anda." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      token: order.intake_token,
      order: serializeOrderForIntake(order),
    });
  } catch (error) {
    console.error("POST /api/orders/[kode]/intake error:", error);
    return NextResponse.json(
      { error: "Gagal memverifikasi pesanan." },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ kode: string }> }
) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (!(await rateLimit(`intake-save:${ip}`, 30, 15 * 60 * 1000))) {
      return NextResponse.json(
        { error: "Terlalu banyak penyimpanan dalam waktu singkat. Coba lagi sebentar lagi." },
        { status: 429 }
      );
    }

    const { kode } = await params;
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Format data formulir tidak valid." }, { status: 400 });
    }

    const token = typeof body.token === "string" ? body.token.trim() : "";
    const status = body.status === "submitted" ? "submitted" : "draft";

    if (!token) {
      return NextResponse.json({ error: "Token akses formulir tidak valid." }, { status: 401 });
    }

    const existing = await findOrderByCodeAndIntakeToken(decodeURIComponent(kode), token);
    if (!existing) {
      return NextResponse.json(
        { error: "Tautan formulir tidak valid atau pesanan tidak ditemukan." },
        { status: 404 }
      );
    }
    if (existing.status === "cancelled") {
      return NextResponse.json(
        { error: "Pesanan ini sudah dibatalkan sehingga formulir tidak dapat diubah." },
        { status: 409 }
      );
    }

    const updated = await saveOrderIntakeData({
      kode: decodeURIComponent(kode),
      token,
      status,
      data: body.data,
    });
    if (!updated) {
      return NextResponse.json({ error: "Gagal menyimpan data formulir." }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      order: serializeOrderForIntake(updated),
    });
  } catch (error) {
    console.error("PUT /api/orders/[kode]/intake error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan data formulir ke server." },
      { status: 500 }
    );
  }
}
