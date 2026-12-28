import { Suspense } from "react";
import type { Metadata } from "next";
import { getThemePrice } from "@/lib/themePrices";
import { getOrderByCode, getOrderPaymentDeadline } from "@/lib/orders";
import { buildIntakePath, normalizeIntakeStatus } from "@/lib/orderIntake";
import { renderDynamicQrisDataUri } from "@/lib/qrisDynamic";
import { getStaticQrisDataUri, getStaticQrisPayload } from "@/lib/qrisStatis";
import { getSiteSettings } from "@/lib/siteSettings";
import CheckoutLive from "./CheckoutLive";
import styles from "./checkout.module.css";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

async function CheckoutContent({ params }: { params: Promise<{ kode: string }> }) {
  const { kode } = await params;
  const order = await getOrderByCode(decodeURIComponent(kode));
  if (!order) {
    return (
      <main className={styles.page}>
        <div className={styles.container}>
          <section className={styles.noticeCard}>
            Pesanan tidak ditemukan. Periksa kembali kode pesanan Anda atau hubungi admin.
          </section>
        </div>
      </main>
    );
  }

  const amount =
    typeof order.nominal === "number" && Number.isFinite(order.nominal) && order.nominal >= 0
      ? Number(order.nominal)
      : (await getThemePrice(order.tema_id)).nominal;
  const hasVoucher =
    Boolean(order.voucher_kode) && (Number(order.diskon_nominal) || 0) > 0;
  const hargaAwal =
    Number(order.harga_awal) > 0
      ? Number(order.harga_awal)
      : amount + (Number(order.diskon_nominal) || 0);
  // Kolom status_bayar default-nya "paid", jadi penanda lunas yang aman adalah
  // adanya metode_bayar terisi (ditulis admin saat verifikasi manual di
  // Laporan Keuangan, mis. "QRIS"). Baris lama hasil DOKU juga terdeteksi
  // karena metode lamanya terisi ("Doku · …" / "QRIS Dinamis").
  const paid =
    order.status_bayar === "paid" && Boolean(order.metode_bayar?.trim());
  const paymentVerified =
    Boolean(order.metode_bayar?.trim()) &&
    (order.status_bayar === "paid" || order.status_bayar === "partial");
  const needsPayment = !paid && order.status !== "cancelled";
  // Tautan checkout punya masa berlaku sejak pesanan dibuat. Lewat batasnya
  // QRIS tidak lagi ditampilkan (dan gambar private tidak dimuat) agar
  // tautan lama tidak bisa dipakai/di-spam tanpa batas waktu.
  const paymentDeadline = getOrderPaymentDeadline(order.created_at);
  // Server Component dirender sekali per request (data pesanan dari DB),
  // jadi membaca waktu request di sini aman dan memang diinginkan.
  // eslint-disable-next-line react-hooks/purity
  const nowMs = Date.now();
  const paymentExpired =
    needsPayment && paymentDeadline !== null && paymentDeadline.getTime() < nowMs;
  const deadlineLabel = paymentDeadline
    ? paymentDeadline.toLocaleString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;
  // QRIS dinamis per pesanan: bila payload merchant private tersimpan, QR
  // dibuat server-side dengan nominal pesanan terkunci di dalamnya.
  // Tanpa payload, fallback ke gambar QRIS statis private. Keduanya hanya
  // dimuat server-side sebagai data URI untuk halaman ini — tanpa URL publik.
  const canShowQr = needsPayment && !paymentExpired && amount > 0;
  const qrisPayload = canShowQr ? await getStaticQrisPayload().catch(() => null) : null;
  const dynamicQrisDataUri =
    canShowQr && qrisPayload
      ? await renderDynamicQrisDataUri(qrisPayload, amount).catch(() => null)
      : null;
  const staticQrisDataUri =
    canShowQr && !dynamicQrisDataUri
      ? await getStaticQrisDataUri().catch(() => null)
      : null;
  const qrDataUri = dynamicQrisDataUri ?? staticQrisDataUri;
  const isDynamicQr = Boolean(dynamicQrisDataUri);
  const siteSettings = needsPayment ? await getSiteSettings().catch(() => null) : null;
  const adminWaDigits = (() => {
    const digits = (siteSettings?.whatsapp || "").replace(/[^0-9]/g, "");
    if (!digits) return "";
    return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  })();
  const waConfirmHref = adminWaDigits
    ? `https://wa.me/${adminWaDigits}?text=${encodeURIComponent(
        `Halo Admin InovaInvite, saya sudah membayar pesanan ${order.kode_pesanan} sebesar ${formatRupiah(amount)} via QRIS. Mohon konfirmasinya.`
      )}`
    : null;
  const waRenewHref = adminWaDigits
    ? `https://wa.me/${adminWaDigits}?text=${encodeURIComponent(
        `Halo Admin InovaInvite, tautan pembayaran pesanan ${order.kode_pesanan} sudah kedaluwarsa. Mohon diterbitkan ulang agar saya bisa membayar.`
      )}`
    : null;
  const intakeHref = buildIntakePath(order.kode_pesanan, order.intake_token);
  const intakeStatus = normalizeIntakeStatus(order.intake_status);

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.brand}>InovaInvite</span>
          <span className={styles.headerTag}>Pembayaran QRIS</span>
        </header>

        <section className={styles.summaryCard}>
          <div className={styles.summaryTop}>
            <div>
              <span className={styles.summaryLabel}>Kode Pesanan</span>
              <strong className={styles.summaryCode}>{order.kode_pesanan}</strong>
            </div>
            <span className={styles.summaryStatus}>
              {paid
                ? "Lunas"
                : paymentVerified
                  ? "DP Diverifikasi"
                  : order.status === "cancelled"
                    ? "Dibatalkan"
                    : "Menunggu Pembayaran"}
            </span>
          </div>

          <div className={styles.summaryGrid}>
            <div className={styles.summaryItem}>
              <span>Tema</span>
              <strong>{order.nama_tema}</strong>
            </div>
            <div className={styles.summaryItem}>
              <span>Pemesan</span>
              <strong>{order.nama_pemesan}</strong>
            </div>
            {order.judul_acara ? (
              <div className={styles.summaryItem}>
                <span>Acara</span>
                <strong>{order.judul_acara}</strong>
              </div>
            ) : null}
          </div>

          {hasVoucher ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                paddingBottom: 12,
                marginBottom: 12,
                borderBottom: "1px dashed #e3ddd0",
                fontSize: 13,
                color: "#4e566a",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span>Harga Tema</span>
                <span style={{ textDecoration: "line-through", color: "#8a92a5" }}>
                  {formatRupiah(hargaAwal)}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <span>
                  Voucher <strong>{order.voucher_kode}</strong> (-{order.diskon_persen}%)
                </span>
                <strong style={{ color: "#166534" }}>
                  -{formatRupiah(Number(order.diskon_nominal) || 0)}
                </strong>
              </div>
            </div>
          ) : null}

          <div className={styles.totalRow}>
            <span>Total Pembayaran</span>
            <strong>{amount === 0 ? "Gratis (Rp 0)" : formatRupiah(amount)}</strong>
          </div>

        </section>

        {paid ? (
          <section className={styles.noticeCard}>
            Pesanan ini sudah dibayar. Terima kasih!
          </section>
        ) : order.status === "cancelled" ? (
          <section className={styles.noticeCard}>
            Pesanan ini sudah dibatalkan. Hubungi admin bila perlu bantuan.
          </section>
        ) : paymentExpired ? (
          <section className={styles.noticeCard}>
            Tautan pembayaran pesanan <strong>{order.kode_pesanan}</strong> sudah kedaluwarsa
            {deadlineLabel ? <> sejak {deadlineLabel}</> : ""} dan tidak dapat dipakai lagi.
            Hubungi admin untuk menerbitkan ulang tautan pembayaran
            {waRenewHref ? (
              <>
                {" "}
                lewat{" "}
                <a href={waRenewHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp admin
                </a>
              </>
            ) : (
              "."
            )}
          </section>
        ) : amount === 0 ? (
          <section className={styles.noticeCard}>
            Pesanan <strong>{order.kode_pesanan}</strong> mendapatkan potongan voucher 100% (Gratis).
            Silakan konfirmasi ke admin
            {waConfirmHref ? (
              <>
                {" "}
                lewat{" "}
                <a href={waConfirmHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp admin
                </a>
              </>
            ) : (
              ""
            )}{" "}
            agar pesanan segera diverifikasi dan formulir data undangan dapat diisi.
          </section>
        ) : qrDataUri ? (
          <section className={styles.methodsCard}>
            <h2 className={styles.methodsTitle}>Bayar dengan QRIS</h2>
            <p className={styles.methodsLead}>
              {isDynamicQr ? (
                <>
                  QR di bawah dibuat khusus pesanan ini — nominal{" "}
                  <strong>{formatRupiah(amount)}</strong> sudah terisi otomatis. Scan dan bayar
                  dengan aplikasi pembayaran apa pun, lalu kirim bukti pembayaran ke admin lewat
                  WhatsApp dengan menyertakan kode pesanan{" "}
                  <strong>{order.kode_pesanan}</strong>.
                </>
              ) : (
                <>
                  Scan QRIS di bawah ini lalu bayar <strong>persis {formatRupiah(amount)}</strong>{" "}
                  agar mudah diverifikasi. Setelah membayar, kirim bukti pembayaran ke admin lewat
                  WhatsApp dengan menyertakan kode pesanan{" "}
                  <strong>{order.kode_pesanan}</strong>.
                </>
              )}
            </p>
            <CheckoutLive
              kodePesanan={order.kode_pesanan}
              deadlineMs={paymentDeadline ? paymentDeadline.getTime() : null}
              deadlineLabel={deadlineLabel}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUri}
              alt="Kode QRIS untuk pembayaran"
              className={styles.staticQrisImage}
            />
            {waConfirmHref ? (
              <a
                href={waConfirmHref}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.waConfirmBtn}
              >
                Kirim Bukti Pembayaran via WhatsApp →
              </a>
            ) : (
              <p className={styles.methodsLead}>
                Setelah membayar, hubungi admin dan sebutkan kode pesanan Anda.
              </p>
            )}
          </section>
        ) : (
          <section className={styles.noticeCard}>
            QRIS belum diatur oleh admin. Hubungi admin untuk menyelesaikan pembayaran
            pesanan <strong>{order.kode_pesanan}</strong>
            {waConfirmHref ? (
              <>
                {" "}
                lewat{" "}
                <a href={waConfirmHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp admin
                </a>
              </>
            ) : (
              "."
            )}
          </section>
        )}

        {paymentVerified && order.status !== "cancelled" ? (
          <section className={styles.intakeCard}>
            <div className={styles.intakeCardTop}>
              <div>
                <span className={styles.intakeKicker}>Pembayaran Terverifikasi · Langkah Selanjutnya</span>
                <h2 className={styles.intakeTitle}>Lengkapi Data &amp; Bahan Undangan</h2>
              </div>
              <span
                className={`${styles.intakeBadge} ${
                  intakeStatus === "submitted"
                    ? styles.intakeBadgeDone
                    : intakeStatus === "draft"
                      ? styles.intakeBadgeDraft
                      : styles.intakeBadgeEmpty
                }`}
              >
                {intakeStatus === "submitted"
                  ? "✓ Data Terkirim"
                  : intakeStatus === "draft"
                    ? "✎ Draf Tersimpan"
                    : "Siap Diisi"}
              </span>
            </div>
            <p className={styles.intakeDesc}>
              Terima kasih, pembayaran Anda sudah diverifikasi admin! Silakan lengkapi detail
              jadwal, alamat, foto, rekening, atau lagu sesuai fitur yang Anda pilih agar tim kami
              segera mengecek &amp; menata undangan Anda.
            </p>
            <a href={intakeHref} className={styles.intakeBtn}>
              {intakeStatus === "submitted"
                ? "Lihat / Perbarui Data Undangan →"
                : intakeStatus === "draft"
                  ? "Lanjutkan Mengisi Data Undangan →"
                  : "Isi Formulir Data Undangan →"}
            </a>
          </section>
        ) : null}

        <p className={styles.footerNote}>
          {paymentVerified
            ? "Data yang Anda isi akan dicek terlebih dahulu oleh admin sebelum undangan diterbitkan."
            : "Pembayaran akan diverifikasi manual oleh admin setelah bukti transfer diterima. Setelah terverifikasi, tautan formulir pengisian data undangan langsung dikirim ke WhatsApp Anda dan terbuka otomatis di halaman ini."}
        </p>
      </div>
    </main>
  );
}

export default function CheckoutPage({ params }: { params: Promise<{ kode: string }> }) {
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <div className={styles.container}>
            <section className={styles.noticeCard}>Memuat halaman checkout...</section>
          </div>
        </main>
      }
    >
      <CheckoutContent params={params} />
    </Suspense>
  );
}
