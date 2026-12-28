import { connection, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { getPendingOrdersCount } from "@/lib/orders";
import { getAllUndangan } from "@/lib/undangan";

export async function GET() {
  await connection();
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
  }

  try {
    const [undangan, pendingOrdersCount] = await Promise.all([
      getAllUndangan(),
      getPendingOrdersCount(),
    ]);

    return NextResponse.json({ undangan, pendingOrdersCount });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/admin/undangan error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar undangan dari database." },
      { status: 500 }
    );
  }
}
