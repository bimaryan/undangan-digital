import { Suspense } from "react";
import type { Metadata } from "next";
import { getThemeBasePrice } from "@/lib/finance";
import { getOrderByCode } from "@/lib/orders";
import CheckoutMethods from "./CheckoutMethods";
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
    order.nominal && Number(order.nominal) > 0
      ? Number(order.nominal)
      : getThemeBasePrice(order.tema_id);
  const paidViaDoku =
    order.status_bayar === "paid" && Boolean(order.metode_bayar?.startsWith("Doku"));

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <span className={styles.brand}>InovaInvite</span>
          <span className={styles.headerTag}>Pembayaran Aman</span>
        </header>

        <section className={styles.summaryCard}>
          <div className={styles.summaryTop}>
            <div>
              <span className={styles.summaryLabel}>Kode Pesanan</span>
              <strong className={styles.summaryCode}>{order.kode_pesanan}</strong>
            </div>
            <span className={styles.summaryStatus}>
              {paidViaDoku
                ? "Lunas"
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

          <div className={styles.totalRow}>
            <span>Total Pembayaran</span>
            <strong>{formatRupiah(amount)}</strong>
          </div>
        </section>

        {paidViaDoku ? (
          <section className={styles.noticeCard}>
            Pesanan ini sudah dibayar melalui Doku. Terima kasih!
          </section>
        ) : order.status === "cancelled" ? (
          <section className={styles.noticeCard}>
            Pesanan ini sudah dibatalkan. Hubungi admin bila perlu bantuan.
          </section>
        ) : (
          <CheckoutMethods kodePesanan={order.kode_pesanan} />
        )}

        <p className={styles.footerNote}>
          Pembayaran diproses oleh Doku. Mode sandbox aktif - tidak ada dana sungguhan yang
          ditagih. Status akan diperbarui otomatis setelah pembayaran dikonfirmasi.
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
