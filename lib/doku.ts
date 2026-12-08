import crypto from "node:crypto";

export type DokuConfig = {
  clientId: string;
  secretKey: string;
  baseUrl: string;
};

export const DOKU_CHECKOUT_TARGET = "/checkout/v1/payment";

export const DOKU_PAYMENT_METHODS = [
  "VIRTUAL_ACCOUNT_BCA",
  "VIRTUAL_ACCOUNT_BANK_MANDIRI",
  "VIRTUAL_ACCOUNT_BRI",
  "VIRTUAL_ACCOUNT_BNI",
  "VIRTUAL_ACCOUNT_BANK_PERMATA",
  "VIRTUAL_ACCOUNT_BANK_CIMB",
  "VIRTUAL_ACCOUNT_BANK_DANAMON",
  "VIRTUAL_ACCOUNT_DOKU",
  "QRIS",
  "EMONEY_OVO",
  "EMONEY_DANA",
  "EMONEY_SHOPEEPAY",
  "CREDIT_CARD",
  "ONLINE_TO_OFFLINE_ALFA",
  "ONLINE_TO_OFFLINE_INDOMARET",
] as const;

export type DokuPaymentMethod = (typeof DOKU_PAYMENT_METHODS)[number];

export function sanitizeDokuText(value: string, fallback: string): string {
  const cleaned = String(value || "")
    .replace(/[^a-zA-Z0-9 .\-/+,=_:@%()']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || fallback;
}

export function getDokuConfig(): DokuConfig | null {
  const clientId = process.env.DOKU_CLIENT_ID?.trim();
  const secretKey = process.env.DOKU_SECRET_KEY?.trim();
  if (!clientId || !secretKey) return null;
  const isProduction = process.env.DOKU_IS_PRODUCTION === "true";
  return {
    clientId,
    secretKey,
    baseUrl: isProduction ? "https://api.doku.com" : "https://api-sandbox.doku.com",
  };
}

export function getDokuTimestamp(date = new Date()): string {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

export function createDokuSignature(input: {
  clientId: string;
  requestId: string;
  timestamp: string;
  target: string;
  secretKey: string;
  body?: string;
}): string {
  const components = [
    `Client-Id:${input.clientId}`,
    `Request-Id:${input.requestId}`,
    `Request-Timestamp:${input.timestamp}`,
    `Request-Target:${input.target}`,
  ];

  if (input.body) {
    const digest = crypto.createHash("sha256").update(input.body).digest("base64");
    components.push(`Digest:${digest}`);
  }

  const hmac = crypto
    .createHmac("sha256", input.secretKey)
    .update(components.join("\n"))
    .digest("base64");

  return `HMACSHA256=${hmac}`;
}

export function verifyDokuNotification(input: {
  clientId: string;
  requestId: string;
  timestamp: string;
  signature: string;
  target: string;
  rawBody: string;
}): boolean {
  const config = getDokuConfig();
  if (!config) return false;
  if (!input.clientId || !input.requestId || !input.timestamp || !input.signature) return false;

  const expected = createDokuSignature({
    clientId: input.clientId,
    requestId: input.requestId,
    timestamp: input.timestamp,
    target: input.target,
    secretKey: config.secretKey,
    body: input.rawBody,
  });

  const a = Buffer.from(expected);
  const b = Buffer.from(input.signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export type DokuCheckoutResult = {
  paymentUrl: string;
  tokenId?: string;
  expiredDate?: string;
};

export async function createDokuCheckoutPayment(input: {
  invoiceNumber: string;
  amount: number;
  itemName: string;
  customerName: string;
  customerPhone: string;
  callbackUrl: string;
  notificationUrl: string;
  paymentMethodTypes?: string[];
}): Promise<DokuCheckoutResult> {
  const config = getDokuConfig();
  if (!config) throw new Error("DOKU_NOT_CONFIGURED");

  const requestId = crypto.randomUUID();
  const timestamp = getDokuTimestamp();
  const amount = Math.max(1, Math.round(input.amount));
  const itemName = sanitizeDokuText(input.itemName, "Undangan Digital");
  const customerName = sanitizeDokuText(input.customerName, "Pelanggan");

  const payload = {
    order: {
      amount,
      invoice_number: input.invoiceNumber,
      currency: "IDR",
      callback_url: input.callbackUrl,
      auto_redirect: true,
      line_items: [
        {
          id: input.invoiceNumber,
          name: itemName,
          quantity: 1,
          price: amount,
          category: "services",
        },
      ],
    },
    payment: {
      payment_due_date: 60,
      ...(input.paymentMethodTypes && input.paymentMethodTypes.length > 0
        ? { payment_method_types: input.paymentMethodTypes }
        : {}),
    },
    customer: {
      id: input.invoiceNumber,
      name: customerName,
      phone: input.customerPhone,
    },
    additional_info: {
      override_notification_url: input.notificationUrl,
    },
  };

  const body = JSON.stringify(payload);
  const signature = createDokuSignature({
    clientId: config.clientId,
    requestId,
    timestamp,
    target: DOKU_CHECKOUT_TARGET,
    secretKey: config.secretKey,
    body,
  });

  const res = await fetch(`${config.baseUrl}${DOKU_CHECKOUT_TARGET}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Client-Id": config.clientId,
      "Request-Id": requestId,
      "Request-Timestamp": timestamp,
      Signature: signature,
    },
    body,
    cache: "no-store",
  });

  const data = (await res.json().catch(() => null)) as
    | {
        message?: string[];
        error_messages?: string[];
        response?: {
          payment?: { url?: string; token_id?: string; expired_date?: string };
        };
      }
    | null;

  const paymentUrl = data?.response?.payment?.url;
  if (!res.ok || !paymentUrl) {
    const detail =
      data?.error_messages?.join(", ") ||
      data?.message?.join(", ") ||
      `Doku menolak permintaan (HTTP ${res.status}).`;
    throw new Error(detail);
  }

  return {
    paymentUrl,
    tokenId: data?.response?.payment?.token_id,
    expiredDate: data?.response?.payment?.expired_date,
  };
}
