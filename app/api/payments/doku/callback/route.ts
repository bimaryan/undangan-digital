import { NextRequest, NextResponse } from "next/server";
import { verifyDokuNotification } from "@/lib/doku";
import { markOrderPaid } from "@/lib/orders";

type DokuNotification = {
  order?: { invoice_number?: string; amount?: string | number };
  transaction?: { status?: string };
  channel?: { id?: string };
  service?: { id?: string };
};

export async function POST(req: NextRequest) {
  const rawBody = await req.text();

  const valid = verifyDokuNotification({
    clientId: req.headers.get("client-id") || "",
    requestId: req.headers.get("request-id") || "",
    timestamp: req.headers.get("request-timestamp") || "",
    signature: req.headers.get("signature") || "",
    target: req.nextUrl.pathname,
    rawBody,
  });

  if (!valid) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  let data: DokuNotification;
  try {
    data = JSON.parse(rawBody) as DokuNotification;
  } catch {
    return new NextResponse("Invalid body", { status: 400 });
  }

  const invoice = String(data.order?.invoice_number ?? "").trim();
  const status = String(data.transaction?.status ?? "").toUpperCase();
  const amount = Number(data.order?.amount) || 0;
  const channel = String(data.channel?.id ?? data.service?.id ?? "DOKU");

  if (invoice && status === "SUCCESS" && amount > 0) {
    try {
      await markOrderPaid(invoice, amount, `Doku · ${channel}`);
    } catch (error) {
      console.error("Gagal menandai pesanan lunas:", error);
      return new NextResponse("Database error", { status: 500 });
    }
  }

  return new NextResponse("OK", { status: 200 });
}
