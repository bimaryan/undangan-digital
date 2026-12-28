import { connection, NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { listOrders } from "@/lib/orders";

export async function GET() {
  await connection();
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
  }

  try {
    const orders = await listOrders();
    const counts = {
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      confirmed: orders.filter((o) => o.status === "confirmed").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    };

    return NextResponse.json({ orders, counts });
  } catch (error) {
    unstable_rethrow(error);
    console.error("GET /api/admin/orders error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pesanan dari database." },
      { status: 500 }
    );
  }
}
