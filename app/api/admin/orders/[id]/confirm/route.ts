import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { confirmOrderAndCreateInvitation } from "@/lib/orders";
import { isSameOrigin } from "@/lib/session";
import {
  enqueueWaMessage,
  getWaBotRuntime,
  readWaConfig,
  renderWaTemplate,
} from "@/lib/waBot";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const { id } = await params;
    const orderId = Number(id);
    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
      return NextResponse.json({ error: "ID pesanan tidak valid." }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const customSlug = typeof body?.slug === "string" ? body.slug.trim() : undefined;
    const customToken = typeof body?.akses_token === "string" ? body.akses_token.trim() : undefined;
    const resendToken = body?.resendToken === true;

    const result = await confirmOrderAndCreateInvitation(orderId, {
      customSlug,
      customToken,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/pesanan");
    revalidatePath("/admin/keuangan");
    revalidatePath(`/u/${result.undangan.slug}`);

    const safeOrder = { ...result.order };
    delete safeOrder.undangan_akses_token;

    const origin = (process.env.NEXT_PUBLIC_SITE_URL || "https://inovainvite.com").replace(
      /\/+$/,
      ""
    );
    const publicUrl = `${origin}/u/${result.undangan.slug}`;
    const hostUrl = `${origin}/admin/u/${result.undangan.slug}/masuk#token=${result.undangan.akses_token}`;

    let wa = {
      queued: false,
      connected: false,
      message: "Token tidak dikirim ulang karena pesanan sudah pernah dikonfirmasi.",
    };

    if ((!result.alreadyConfirmed || resendToken) && result.undangan.akses_token) {
      const config = readWaConfig();
      const runtime = getWaBotRuntime();
      const text = renderWaTemplate(config.tokenMessage, {
        nama: result.order.nama_pemesan,
        judul: result.order.judul_acara || result.undangan.nama_anak || "-",
        link: publicUrl,
        token: result.undangan.akses_token,
        hostLink: hostUrl,
        kode: result.order.kode_pesanan,
      });
      const job = enqueueWaMessage({
        to: result.order.whatsapp,
        message: text,
        orderId: result.order.id,
      });

      wa = {
        queued: Boolean(job),
        connected: runtime.state === "open",
        message: !job
          ? "Token gagal dimasukkan ke antrean WhatsApp."
          : runtime.state === "open"
            ? "Token dikirim melalui bot WhatsApp."
            : "Token masuk antrean dan akan dikirim saat bot WhatsApp terhubung.",
      };
    }

    return NextResponse.json({
      ok: true,
      alreadyConfirmed: result.alreadyConfirmed,
      order: safeOrder,
      undangan: {
        id: result.undangan.id,
        slug: result.undangan.slug,
        nama_anak: result.undangan.nama_anak,
        kategori: result.undangan.kategori,
        tema_id: result.undangan.tema_id,
      },
      publicPath: `/u/${result.undangan.slug}`,
      hostPath: `/admin/u/${result.undangan.slug}/akses`,
      wa,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "";
    if (msg === "NOT_FOUND") {
      return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });
    }
    if (msg === "INVALID_TOKEN") {
      return NextResponse.json(
        {
          error:
            "Token tuan rumah harus 6–32 karakter (huruf kecil, angka, tanda minus, atau garis bawah).",
        },
        { status: 400 }
      );
    }
    if (msg === "DUPLICATE_TOKEN") {
      return NextResponse.json(
        { error: "Token tuan rumah tersebut sudah digunakan undangan lain. Pilih token lain." },
        { status: 409 }
      );
    }
    if (msg.startsWith("Skema database belum lengkap")) {
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    console.error("POST /api/admin/orders/[id]/confirm error:", error);
    return NextResponse.json(
      { error: "Gagal mengonfirmasi pesanan dan membuat undangan baru." },
      { status: 500 }
    );
  }
}
