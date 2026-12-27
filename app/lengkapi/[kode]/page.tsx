import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import {
  findOrderByCodeAndIntakeToken,
  getOrderWithIntakeByCode,
} from "@/lib/orderIntakeServer";
import {
  createEmptyIntakeData,
  normalizeIntakeStatus,
  sanitizeOrderIntakeData,
} from "@/lib/orderIntake";
import { getRecommendedLayout, sanitizeFeatures, sanitizeLayoutId } from "@/lib/orderPresets";
import { getSiteSettings } from "@/lib/siteSettings";
import IntakeFormClient, { type IntakeOrderPayload } from "./IntakeFormClient";
import styles from "./intake.module.css";

export const metadata: Metadata = {
  title: "Lengkapi Data Undangan",
  robots: { index: false, follow: false },
};

export const instant = false;

async function IntakeLoader({
  params,
  searchParams,
}: {
  params: Promise<{ kode: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { kode } = await params;
  const { token } = await searchParams;
  const cleanKode = decodeURIComponent(kode).trim();
  const cleanToken = (token || "").trim();

  const [siteSettings, rawOrder] = await Promise.all([
    getSiteSettings().catch(() => null),
    cleanToken
      ? findOrderByCodeAndIntakeToken(cleanKode, cleanToken).catch(() => null)
      : Promise.resolve(null),
  ]);

  const adminWaDigits = (() => {
    const digits = (siteSettings?.whatsapp || "6287892603030").replace(/[^0-9]/g, "");
    return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  })();

  if (rawOrder && cleanToken) {
    const fitur = sanitizeFeatures(rawOrder.fitur, rawOrder.kategori);
    const layoutId = sanitizeLayoutId(
      rawOrder.layout_id,
      getRecommendedLayout(rawOrder.kategori, fitur)
    );
    const baseEmpty = createEmptyIntakeData({
      judul_acara: rawOrder.judul_acara,
      tanggal_acara: rawOrder.tanggal_acara,
      nama_pemesan: rawOrder.nama_pemesan,
    });
    const stored = rawOrder.intake_data
      ? sanitizeOrderIntakeData(rawOrder.intake_data)
      : baseEmpty;

    const initialOrder: IntakeOrderPayload = {
      kode_pesanan: rawOrder.kode_pesanan,
      kategori: rawOrder.kategori,
      tema_id: rawOrder.tema_id,
      nama_tema: rawOrder.nama_tema,
      nama_pemesan: rawOrder.nama_pemesan,
      judul_acara: rawOrder.judul_acara || "",
      tanggal_acara: rawOrder.tanggal_acara || "",
      fitur,
      layout_id: layoutId,
      status: rawOrder.status,
      intake_status: normalizeIntakeStatus(rawOrder.intake_status),
      intake_updated_at: rawOrder.intake_updated_at || null,
      intake_data: {
        ...baseEmpty,
        ...stored,
        judul_acara: stored.judul_acara || baseEmpty.judul_acara,
        tanggal_acara: stored.tanggal_acara || baseEmpty.tanggal_acara,
        nama_utama: stored.nama_utama || baseEmpty.nama_utama,
        nama_orang_tua: stored.nama_orang_tua || baseEmpty.nama_orang_tua,
      },
    };

    return (
      <IntakeFormClient
        kodePesanan={cleanKode}
        initialToken={cleanToken}
        initialOrder={initialOrder}
        orderExists
        adminWhatsapp={adminWaDigits}
      />
    );
  }

  const orderExists = Boolean(await getOrderWithIntakeByCode(cleanKode).catch(() => null));

  return (
    <IntakeFormClient
      kodePesanan={cleanKode}
      initialToken=""
      initialOrder={null}
      orderExists={orderExists}
      adminWhatsapp={adminWaDigits}
    />
  );
}

export default function LengkapiDataPage({
  params,
  searchParams,
}: {
  params: Promise<{ kode: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <div className={styles.container}>
            <section className={styles.card}>
              <p className={styles.loadingText}>Memuat formulir kelengkapan data undangan...</p>
            </section>
          </div>
        </main>
      }
    >
      <IntakeLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}
