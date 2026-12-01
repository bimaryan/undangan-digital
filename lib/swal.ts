"use client";

import Swal, { type SweetAlertIcon } from "sweetalert2";

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  showCloseButton: true,
  timer: 3500,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener("mouseenter", Swal.stopTimer);
    toast.addEventListener("mouseleave", Swal.resumeTimer);
  },
});

type ToastOptions = {
  icon: SweetAlertIcon;
  title: string;
  text?: string;
  timer?: number;
};

export function showToast({ icon, title, text, timer = 3500 }: ToastOptions) {
  const toneClass =
    icon === "success"
      ? "swal-toast-success"
      : icon === "error"
        ? "swal-toast-error"
        : icon === "warning"
          ? "swal-toast-warning"
          : "";

  return Toast.fire({
    icon,
    title,
    text,
    timer,
    customClass: {
      popup: `swal-flat-toast ${toneClass}`.trim(),
    },
  });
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
