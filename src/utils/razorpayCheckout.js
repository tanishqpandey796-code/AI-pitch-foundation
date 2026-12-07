const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

let scriptLoadPromise = null;

export function loadRazorpayCheckoutScript() {
  if (typeof window !== 'undefined' && typeof window.Razorpay === 'function') {
    return Promise.resolve(true);
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Razorpay Checkout SDK')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error('Unable to load Razorpay Standard Checkout. Check your internet connection.'));
    };
    document.body.appendChild(script);
  });

  return scriptLoadPromise;
}

/**
 * Launches official Razorpay Standard Checkout using server-generated order metadata.
 * Never handles secrets or custom card/UPI credentials.
 */
export async function openRazorpayCheckout({
  order,
  prefill = {},
  description = 'Service Booking Payment',
  onSuccess,
  onFailure,
  onDismiss,
}) {
  await loadRazorpayCheckoutScript();

  if (typeof window.Razorpay !== 'function') {
    throw new Error('Razorpay Checkout SDK is unavailable in this browser.');
  }

  const options = {
    key: order.keyId,
    amount: order.amountPaise,
    currency: order.currency || 'INR',
    name: 'DirectPro Services',
    description,
    order_id: order.orderId,
    prefill: {
      name: prefill.name || '',
      email: prefill.email || '',
      contact: prefill.phone || '',
    },
    notes: {
      bookingId: order.bookingId,
      bookingCode: order.bookingCode,
    },
    theme: {
      color: '#173B68',
    },
    handler: (response) => {
      onSuccess?.(response);
    },
    modal: {
      ondismiss: () => {
        onDismiss?.();
      },
    },
  };

  const instance = new window.Razorpay(options);
  if (typeof instance.on === 'function') {
    instance.on('payment.failed', (failurePayload) => {
      const reason =
        failurePayload?.error?.description ||
        failurePayload?.error?.reason ||
        'Payment failed at Razorpay Checkout.';
      onFailure?.(reason, failurePayload);
    });
  }
  instance.open();
  return instance;
}
