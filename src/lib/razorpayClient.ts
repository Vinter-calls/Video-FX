interface RazorpaySuccessPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { email?: string };
  theme?: { color?: string };
  handler: (response: RazorpaySuccessPayload) => void;
  modal?: { ondismiss?: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function startRazorpayCheckout({
  accessToken,
  itemType,
  itemId,
  onSuccess,
  onError,
  onDismiss,
}: {
  accessToken: string;
  itemType: 'plan' | 'pack';
  itemId: string;
  onSuccess: (newCredits: number) => void;
  onError: (message: string) => void;
  onDismiss?: () => void;
}): Promise<void> {
  const sdkLoaded = await loadRazorpayScript();
  if (!sdkLoaded || !window.Razorpay) {
    onError('Could not load Razorpay Checkout script. Please check your connection.');
    return;
  }

  const orderRes = await fetch('/api/payments/create-order', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ itemType, itemId }),
  });

  const orderData = (await orderRes.json()) as {
    orderId?: string;
    amountPaise?: number;
    currency?: string;
    keyId?: string;
    label?: string;
    userEmail?: string;
    error?: string;
  };

  if (!orderRes.ok || !orderData.orderId || !orderData.keyId) {
    onError(orderData.error || 'Could not initiate Razorpay order.');
    return;
  }

  const rzp = new window.Razorpay({
    key: orderData.keyId,
    amount: orderData.amountPaise || 49900,
    currency: orderData.currency || 'INR',
    name: 'Ride FX India',
    description: orderData.label || 'Ride FX Credits',
    order_id: orderData.orderId,
    prefill: { email: orderData.userEmail },
    theme: { color: '#d4ff2e' },
    modal: {
      ondismiss: () => onDismiss?.(),
    },
    handler: async (paymentResponse) => {
      try {
        const verifyRes = await fetch('/api/payments/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(paymentResponse),
        });
        const verifyData = (await verifyRes.json()) as { ok?: boolean; credits?: number; error?: string };
        if (!verifyRes.ok || !verifyData.ok) {
          onError(verifyData.error || 'Payment signature verification failed.');
          return;
        }
        onSuccess(verifyData.credits ?? 0);
      } catch (err) {
        onError(err instanceof Error ? err.message : 'Payment verification request failed.');
      }
    },
  });

  rzp.open();
}
