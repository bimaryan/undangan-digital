"use client";

import Swal, { type SweetAlertIcon } from "sweetalert2";
import { toast } from "react-hot-toast";

type ToastOptions = {
  icon: SweetAlertIcon;
  title: string;
  text?: string;
  timer?: number;
};

function formatMessage(title: string, text?: string): string {
  return text ? `${title}\n${text}` : title;
}

export function showToast({ icon, title, text, timer = 3500 }: ToastOptions) {
  const options = { duration: timer, style: { whiteSpace: "pre-wrap" as const } };
  if (icon === "success") return toast.success(formatMessage(title, text), options);
  if (icon === "error") return toast.error(formatMessage(title, text), { ...options, duration: timer });
  if (icon === "warning") return toast(formatMessage(title, text), { ...options, icon: "⚠️" });
  return toast(formatMessage(title, text), options);
}

export function toastSuccess(title: string, text?: string) {
  return showToast({ icon: "success", title, text });
}

export function toastError(title: string, text?: string) {
  return showToast({ icon: "error", title, text, timer: 4500 });
}

export function toastWarning(title: string, text?: string) {
  return showToast({ icon: "warning", title, text, timer: 4000 });
}

export function toastInfo(title: string, text?: string) {
  return showToast({ icon: "info", title, text });
}

type ConfirmOptions = {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  icon?: SweetAlertIcon;
};

export async function confirmDialog({
  title,
  text,
  confirmText = "Ya, Lanjutkan",
  cancelText = "Batal",
  danger = false,
  icon = danger ? "warning" : "question",
}: ConfirmOptions): Promise<boolean> {
  const result = await Swal.fire({
    icon,
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    focusCancel: danger,
    customClass: {
      popup: "swal-flat-popup",
      title: "swal-flat-title",
      htmlContainer: "swal-flat-html",
      confirmButton: danger
        ? "swal-flat-confirm swal-flat-confirm-danger"
        : "swal-flat-confirm",
      cancelButton: "swal-flat-cancel",
    },
    buttonsStyling: false,
  });

  return result.isConfirmed;
}

export async function alertDialog({
  title,
  text,
  icon = "info",
  confirmText = "Mengerti",
}: {
  title: string;
  text?: string;
  icon?: SweetAlertIcon;
  confirmText?: string;
}) {
  return Swal.fire({
    icon,
    title,
    text,
    confirmButtonText: confirmText,
    customClass: {
      popup: "swal-flat-popup",
      title: "swal-flat-title",
      htmlContainer: "swal-flat-html",
      confirmButton: "swal-flat-confirm",
    },
    buttonsStyling: false,
  });
}

export async function themeUnavailableAlert({
  themeName,
  reason,
  waUrl,
}: {
  themeName: string;
  reason: string;
  waUrl: string;
}) {
  const result = await Swal.fire({
    icon: "info",
    title: `Tema "${themeName}" Sementara Tidak Tersedia`,
    text: `Alasan: ${reason}.\n\nAnda tetap dapat melihat pratinjau tampilan terakhir tema ini, memilih tema lain yang aktif, atau menghubungi admin via WhatsApp untuk menanyakan jadwal kesiapannya.`,
    showCancelButton: true,
    confirmButtonText: "Pilih Tema Lain",
    cancelButtonText: "Tanya Admin via WhatsApp",
    reverseButtons: true,
    customClass: {
      popup: "swal-flat-popup",
      title: "swal-flat-title",
      htmlContainer: "swal-flat-html",
      confirmButton: "swal-flat-confirm",
      cancelButton: "swal-flat-cancel",
    },
    buttonsStyling: false,
  });

  if (result.dismiss === Swal.DismissReason.cancel && typeof window !== "undefined") {
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }
}
