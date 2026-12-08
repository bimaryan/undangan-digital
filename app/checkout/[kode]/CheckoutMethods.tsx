"use client";

import { useState } from "react";
import styles from "./checkout.module.css";

type Method = { id: string; label: string; hint: string };

const METHOD_GROUPS: Array<{ title: string; methods: Method[] }> = [
  {
    title: "Virtual Account",
    methods: [
      { id: "VIRTUAL_ACCOUNT_BCA", label: "BCA Virtual Account", hint: "m-BCA, ATM, atau internet banking" },
      { id: "VIRTUAL_ACCOUNT_BANK_MANDIRI", label: "Mandiri Virtual Account", hint: "Livin' Mandiri atau ATM" },
      { id: "VIRTUAL_ACCOUNT_BRI", label: "BRI Virtual Account", hint: "BRImo atau ATM BRI" },
      { id: "VIRTUAL_ACCOUNT_BNI", label: "BNI Virtual Account", hint: "BNI Mobile atau ATM" },
      { id: "VIRTUAL_ACCOUNT_BANK_PERMATA", label: "Permata Virtual Account", hint: "PermataMobile atau ATM" },
      { id: "VIRTUAL_ACCOUNT_BANK_CIMB", label: "CIMB Niaga Virtual Account", hint: "OCTO Mobile atau ATM" },
      { id: "VIRTUAL_ACCOUNT_BANK_DANAMON", label: "Danamon Virtual Account", hint: "D-Bank atau ATM" },
      { id: "VIRTUAL_ACCOUNT_DOKU", label: "DOKU Virtual Account", hint: "Untuk semua bank via DOKU" },
    ],
  },
  {
    title: "QRIS",
    methods: [
      {
        id: "QRIS",
        label: "QRIS",
        hint: "Scan pakai GoPay, OVO, DANA, ShopeePay, atau m-banking",
      },
    ],
  },
  {
    title: "E-Wallet",
    methods: [
      { id: "EMONEY_OVO", label: "OVO", hint: "Bayar dari saldo OVO" },
      { id: "EMONEY_DANA", label: "DANA", hint: "Bayar dari saldo DANA" },
      { id: "EMONEY_SHOPEEPAY", label: "ShopeePay", hint: "Bayar dari saldo ShopeePay" },
    ],
  },
  {
    title: "Kartu Kredit / Debit",
    methods: [{ id: "CREDIT_CARD", label: "Kartu Kredit", hint: "Visa, Mastercard, JCB" }],
  },
  {
    title: "Gerai Retail",
    methods: [
      { id: "ONLINE_TO_OFFLINE_ALFA", label: "Alfamart", hint: "Bayar tunai di kasir Alfamart" },
      { id: "ONLINE_TO_OFFLINE_INDOMARET", label: "Indomaret", hint: "Bayar tunai di kasir Indomaret" },
    ],
  },
];

export default function CheckoutMethods({ kodePesanan }: { kodePesanan: string }) {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  const pay = async (methodId: string) => {
    setLoading(methodId);
    setError("");
    try {
      const res = await fetch("/api/orders/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode_pesanan: kodePesanan, method: methodId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.paymentUrl) {
        setError(data.error || "Gagal membuat sesi pembayaran. Coba metode lain.");
        setLoading(null);
        return;
      }
      window.location.assign(data.paymentUrl as string);
    } catch {
      setError("Tidak dapat terhubung ke server pembayaran. Periksa koneksi lalu coba lagi.");
      setLoading(null);
    }
  };

  return (
    <section className={styles.methodsCard}>
      <h2 className={styles.methodsTitle}>Pilih Metode Pembayaran</h2>
      <p className={styles.methodsLead}>
        Tekan salah satu tombol, lalu selesaikan pembayaran di halaman Doku.
      </p>

      {error ? <p className={styles.error}>{error}</p> : null}

      {METHOD_GROUPS.map((group) => (
        <div key={group.title} className={styles.methodGroup}>
          <span className={styles.groupTitle}>{group.title}</span>
          <div className={styles.methodGrid}>
            {group.methods.map((method) => (
              <button
                key={method.id}
                type="button"
                className={styles.methodBtn}
                onClick={() => void pay(method.id)}
                disabled={loading !== null}
              >
                <span className={styles.methodText}>
                  <span className={styles.methodLabel}>{method.label}</span>
                  <span className={styles.methodHint}>{method.hint}</span>
                </span>
                <span className={styles.methodState}>
                  {loading === method.id ? "Membuka..." : "Pilih →"}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
