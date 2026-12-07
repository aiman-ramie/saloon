import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const confirmationClasses = {
  popup: "salon-confirmation",
  confirmButton: "salon-feedback-confirm",
  cancelButton: "salon-feedback-cancel",
};

const confirmation = Swal.mixin({
  iconColor: "var(--salon-violet)",
  buttonsStyling: false,
  showCancelButton: true,
  focusCancel: true,
  customClass: confirmationClasses,
});

const toast = Swal.mixin({
  iconColor: "var(--salon-violet)",
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  showCloseButton: true,
  timerProgressBar: true,
  customClass: { popup: "salon-toast" },
});

export async function confirmAction({ title, message, confirmLabel = "Confirm", destructive = false }) {
  const result = await confirmation.fire({
    icon: "warning",
    ...(destructive && { customClass: { ...confirmationClasses, confirmButton: "salon-feedback-confirm is-destructive" } }),
    titleText: title,
    text: message,
    confirmButtonText: confirmLabel,
    cancelButtonText: "Cancel",
  });
  return result.isConfirmed;
}

export function showToast(message, type = "success") {
  return toast.fire({ target: document.querySelector("dialog[open]") ?? document.body, icon: type, titleText: message, timer: type === "error" ? 7000 : 4500 });
}

export async function askStockQuantity(productName) {
  const result = await confirmation.fire({
    titleText: "Add quantity",
    text: productName,
    input: "number",
    inputLabel: "Quantity to add",
    inputAttributes: { min: "0.001", max: "99999.999", step: "0.001" },
    inputValidator: (value) => !/^\d{1,5}(\.\d{1,3})?$/.test(value) || Number(value) <= 0
      ? "Enter a quantity greater than zero with up to three decimal places." : undefined,
    confirmButtonText: "Add quantity",
    cancelButtonText: "Cancel",
  });
  return result.isConfirmed ? result.value : null;
}
