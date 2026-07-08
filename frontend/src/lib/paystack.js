// Loaded on-demand rather than globally - most sessions never reach checkout.
let scriptPromise = null;

export function loadPaystackScript() {
  if (window.PaystackPop) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load the Paystack payment script'));
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
}

// The amount/reference here only ever come from our own backend's
// /payments/initialize response - never let a caller pass an amount that
// wasn't server-computed, since Paystack will happily charge whatever this
// popup is configured with.
export function openPaystackPopup({ publicKey, email, amount, currency, reference, onSuccess, onClose }) {
  const handler = window.PaystackPop.setup({
    key: publicKey,
    email,
    amount,
    currency,
    ref: reference,
    callback: (response) => onSuccess(response.reference),
    onClose,
  });
  handler.openIframe();
}
