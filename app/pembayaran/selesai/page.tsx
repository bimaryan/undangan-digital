import { Suspense, type CSSProperties } from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pembayaran",
  robots: { index: false, follow: false },
};

const pageStyle: CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "40px 20px",
  background: "#f7f4ec",
  color: "#131b2e",
  fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
};

function PaymentCard({ kode }: { kode?: string }) {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 440,
        background: "#ffffff",
        border: "1px solid #e3ddd0",
        borderRadius: 20,
        padding: "28px 26px",
        textAlign: "center",
        boxShadow: "0 18px 40px rgba(19, 27, 46, 0.08)",
      }}
    >
      <span
        style={{
          display: "inline-block",
          padding: "5px 12px",
          borderRadius: 999,
          background: "#eef7f2",
          border: "1px solid #c5e2d3",
          color: "#1f6347",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        Pembayaran
      </span>
      <h1
        style={{
          margin: "16px 0 8px",
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: 26,
          fontWeight: 600,
        }}
      >
        Terima kasih!
      </h1>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#4e566a" }}>
        Pembayaran Anda akan dikonfirmasi manual oleh admin setelah bukti pembayaran diterima.
        Admin akan menghubungi Anda lewat WhatsApp jika diperlukan.
      </p>
      {kode ? (
        <p style={{ margin: "14px 0 0", fontSize: 13, color: "#4e566a" }}>
          Kode pesanan: <strong style={{ color: "#131b2e" }}>{kode}</strong>
        </p>
      ) : null}
      <Link
        href="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 22,
          minHeight: 44,
          padding: "0 22px",
          borderRadius: 999,
          background: "#131b2e",
          color: "#f7f4ec",
          fontSize: 13,
          fontWeight: 600,
          textDecoration: "none",
        }}
      >
        Kembali ke beranda
      </Link>
    </div>
  );
}

async function PaymentResultContent({
  searchParams,
}: {
  searchParams: Promise<{ kode?: string }>;
}) {
  const { kode } = await searchParams;
  return <PaymentCard kode={kode} />;
}

export default function PaymentResultPage({
  searchParams,
}: {
  searchParams: Promise<{ kode?: string }>;
}) {
  return (
    <main style={pageStyle}>
      <Suspense fallback={<PaymentCard />}>
        <PaymentResultContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
