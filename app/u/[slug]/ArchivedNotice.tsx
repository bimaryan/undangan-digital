import Link from "next/link";
import type { InvitationData } from "@/themes/types";

export function ArchivedNotice({ data }: { data: InvitationData }) {
  const title = data.nama_anak || "Acara Keluarga";
  const host = data.nama_orang_tua || "";
  const dateLabel =
    data.data_json?.tanggal_sampul ||
    data.data_json?.tanggal_acara ||
    (typeof data.tanggal === "string" ? data.tanggal : "");

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#F7F4EC",
        color: "#131B2E",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-tl.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "fixed",
          top: -28,
          left: -28,
          width: 240,
          opacity: 0.22,
          pointerEvents: "none",
          userSelect: "none",
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/flora-br.png"
        alt=""
        aria-hidden="true"
        style={{
          position: "fixed",
          right: -28,
          bottom: -28,
          width: 260,
          opacity: 0.22,
          pointerEvents: "none",
          userSelect: "none",
        }}
      />

      <section
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: 520,
          background: "#FFFFFF",
          border: "1px solid #E5DFD2",
          borderRadius: 24,
          padding: "44px 34px 36px",
          textAlign: "center",
          boxShadow: "0 20px 50px rgba(19, 27, 46, 0.06)",
        }}
      >
        <p
          style={{
            margin: "0 0 12px",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#A44B5C",
          }}
        >
          Undangan Diarsipkan
        </p>

        <h1
          style={{
            margin: "0 0 12px",
            fontFamily: '"Playfair Display", "Cormorant Garamond", Georgia, serif',
            fontSize: "clamp(28px, 5vw, 36px)",
            fontWeight: 500,
            lineHeight: 1.18,
            color: "#131B2E",
          }}
        >
          Acara Telah Berlangsung
        </h1>

        <p
          style={{
            margin: "0 auto 18px",
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 18,
            fontStyle: "italic",
            color: "#A44B5C",
          }}
        >
          {title}
        </p>

        {dateLabel ? (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: "6px 14px",
              borderRadius: 999,
              background: "#F7F4EC",
              border: "1px solid #E5DFD2",
              fontSize: 12.5,
              fontWeight: 500,
              color: "#4B5568",
              marginBottom: 22,
            }}
          >
            {dateLabel}
          </div>
        ) : null}

        <p
          style={{
            margin: "0 auto 28px",
            maxWidth: 400,
            fontSize: 14,
            lineHeight: 1.7,
            color: "#4B5568",
          }}
        >
          Terima kasih atas kehadiran, doa, dan restu yang telah Bapak/Ibu/Saudara/i berikan
          {host ? ` kepada keluarga ${host}` : ""}. Tautan undangan digital ini telah ditutup
          karena rangkaian acara sudah selesai.
        </p>

        <div
          style={{
            paddingTop: 22,
            borderTop: "1px solid #EFEAE0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              height: 44,
              padding: "0 24px",
              borderRadius: 999,
              background: "#131B2E",
              color: "#FFFFFF",
              fontSize: 12.5,
              fontWeight: 600,
              letterSpacing: "0.06em",
              textDecoration: "none",
            }}
          >
            <span>Kembali ke InovaInvite</span>
            <span aria-hidden="true">→</span>
          </Link>

          <span style={{ fontSize: 11.5, color: "#7B8294" }}>
            InovaInvite · Undangan Digital Elegan
          </span>
        </div>
      </section>
    </main>
  );
}
