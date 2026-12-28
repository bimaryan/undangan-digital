import { connection, NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { isSameOrigin } from "@/lib/session";
import {
  getAdminNotifications,
  markAllIntakesSeen,
  markOrderIntakeSeen,
} from "@/lib/adminNotifications";

export async function GET() {
  await connection();
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const payload = await getAdminNotifications();
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("GET /api/admin/notifications error:", error);
    return NextResponse.json(
      { error: "Gagal memuat notifikasi admin." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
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
      return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
    }

    if (body.action === "mark_all_intake_seen") {
      await markAllIntakesSeen();
    } else if (body.action === "mark_intake_seen") {
      await markOrderIntakeSeen({
        orderId: typeof body.orderId === "number" ? body.orderId : undefined,
        kodePesanan: typeof body.kodePesanan === "string" ? body.kodePesanan : undefined,
      });
    } else {
      return NextResponse.json({ error: "Aksi notifikasi tidak dikenal." }, { status: 400 });
    }

    const payload = await getAdminNotifications();
    return NextResponse.json({ ok: true, ...payload });
  } catch (error) {
    console.error("POST /api/admin/notifications error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status notifikasi." },
      { status: 500 }
    );
  }
}
