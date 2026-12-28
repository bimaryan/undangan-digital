import { connection, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { listOrders } from "@/lib/orders";

export async function GET() {
  await connection();
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Sesi admin tidak valid." }, { status: 401 });
    }

    const orders = await listOrders();
    const counts = {
      total: orders.length,
      pending: orders.filter((o) => o.status === "pending").length,
      confirmed: orders.filter((o) => o.status === "confirmed").length,
      cancelled: orders.filter((o) => o.status === "cancelled").length,
    };

    return NextResponse.json({ orders, counts });
  } catch (error) {
    console.error("GET /api/admin/orders error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pesanan dari database." },
      { status: 500 }
    );
  }
}
