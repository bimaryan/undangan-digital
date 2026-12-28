import { connection, NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import { getSiteSettings, updateSiteSettings } from "@/lib/siteSettings";

export async function GET() {
  await connection();
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("GET /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Gagal memuat pengaturan kontak dari database." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
    }

    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Data pengaturan tidak valid." }, { status: 400 });
    }

    const rawWhatsapp =
      typeof body.whatsapp === "string" ? body.whatsapp.replace(/[^0-9]/g, "") : "";
    if (!rawWhatsapp || rawWhatsapp.length < 8) {
      return NextResponse.json(
        { error: "Nomor WhatsApp admin wajib diisi (minimal 8 digit angka)." },
        { status: 400 }
      );
    }

    const rawEmail = typeof body.email === "string" ? body.email.trim() : "";
    if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return NextResponse.json(
        { error: "Format alamat email bantuan tidak valid." },
        { status: 400 }
      );
    }

    const updated = await updateSiteSettings({
      whatsapp: body.whatsapp,
      email: rawEmail,
      jam_layanan: typeof body.jam_layanan === "string" ? body.jam_layanan : "",
      lokasi: typeof body.lokasi === "string" ? body.lokasi : "",
      instagram_url: typeof body.instagram_url === "string" ? body.instagram_url : "",
      tiktok_url: typeof body.tiktok_url === "string" ? body.tiktok_url : "",
      facebook_url: typeof body.facebook_url === "string" ? body.facebook_url : "",
      youtube_url: typeof body.youtube_url === "string" ? body.youtube_url : "",
    });

    revalidatePath("/");
    revalidatePath("/admin/kontak");

    return NextResponse.json({ ok: true, settings: updated });
  } catch (error) {
    console.error("PUT /api/admin/settings error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan kontak & sosial media." },
      { status: 500 }
    );
  }
}
