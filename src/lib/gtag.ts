declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// Google Ads conversion label for a completed order request (the closest
// equivalent to "Purchase" this site has, since there's no online payment —
// see submitOrder in features/orders/actions.ts).
const PURCHASE_CONVERSION_SEND_TO = "AW-944928491/m0jRCOaV59IcEOvtycID";

export function reportPurchaseConversion({
  value,
  transactionId,
}: {
  value: number;
  transactionId: string;
}) {
  if (typeof window === "undefined" || !window.gtag) return;

  window.gtag("event", "conversion", {
    send_to: PURCHASE_CONVERSION_SEND_TO,
    value,
    currency: "LKR",
    transaction_id: transactionId,
  });
}
