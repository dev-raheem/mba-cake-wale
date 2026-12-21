import { isWhatsAppConfigured, siteConfig, whatsappDigits } from "@/config/site";
import { formatDisplayDate, formatDisplayTime, formatPrice } from "@/lib/format";
import { SMALL_CAKES_LABEL, type FulfilmentMethod, type PublicCoupon } from "@/lib/pricing";

export type { FulfilmentMethod };

/**
 * Builds a WhatsApp click-to-chat link. Returns null when no WhatsApp
 * number is configured, so callers never send customers to a wrong chat.
 */
export function whatsappUrl(message: string): string | null {
  if (!isWhatsAppConfigured) return null;
  return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`;
}

/** Link for a customer asking about an order they placed earlier. */
export function orderEnquiryUrl(orderNumber: string): string | null {
  return whatsappUrl(`Hello ${siteConfig.name}! I would like to know about my order ${orderNumber}.`);
}

/** Generic "Hi, I'd like to order" link for buttons outside the cart. */
export function whatsappGreetingUrl(context?: string): string | null {
  const text = context
    ? `Hello ${siteConfig.name}! I would like to know more about: ${context}`
    : `Hello ${siteConfig.name}! I would like to place an order.`;
  return whatsappUrl(text);
}

export interface OrderDetails {
  /** Order number, e.g. "MCW-SHK-500". */
  orderNumber?: string;
  name: string;
  phone: string;
  method: FulfilmentMethod;
  address?: string;
  landmark?: string;
  pickupOutlet?: string;
  date: string;
  time: string;
  notes?: string;
}

export interface MessageItem {
  name: string;
  variant: string;
  quantity: number;
  lineTotal: number;
  message?: string;
  needsPhoto?: boolean;
  /** Mini & Nano Cakes: no promo codes, no free delivery. */
  noOffers?: boolean;
}

export interface MessageTotals {
  subtotal: number;
  discount: number;
  total: number;
  coupon: PublicCoupon | null;
  /** Home delivery with Mini & Nano Cakes: not free. */
  deliveryCharged?: boolean;
  /** The charge, when the shop has set one (0: told by our team). */
  deliveryCharge?: number;
}

export function buildOrderMessage(details: OrderDetails, items: MessageItem[], totals: MessageTotals): string {
  const lines: string[] = [];
  lines.push(`*New Order – ${siteConfig.name}*`);
  if (details.orderNumber) lines.push(`*Order No:* ${details.orderNumber}`);
  lines.push("");
  lines.push(`*Name:* ${details.name.trim()}`);
  lines.push(`*Phone:* +91 ${details.phone}`);
  lines.push("");
  lines.push("*Items:*");
  items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item.name} (${item.variant}) × ${item.quantity} = ${formatPrice(item.lineTotal)}`);
    if (item.message) lines.push(`    Message on cake: "${item.message}"`);
    if (item.needsPhoto) lines.push("    Photo: I will share the photo in this chat");
  });
  lines.push("");
  const promo = totals.coupon && totals.discount > 0 ? totals.coupon : null;
  const charged = details.method === "delivery" && !!totals.deliveryCharged;
  const chargeKnown = charged && (totals.deliveryCharge ?? 0) > 0;
  if (promo || chargeKnown) lines.push(`*Items total:* ${formatPrice(totals.subtotal)}`);
  if (promo) {
    const except = items.some((item) => item.noOffers) ? `, not on ${SMALL_CAKES_LABEL}` : "";
    lines.push(`*Promo code:* ${promo.code} (${promo.percent}% off${except}) −${formatPrice(totals.discount)}`);
  }
  if (chargeKnown) lines.push(`*Delivery charge (${SMALL_CAKES_LABEL}):* ${formatPrice(totals.deliveryCharge ?? 0)}`);
  lines.push(`*Total:* ${formatPrice(totals.total)}${charged && !chargeKnown ? " + delivery charge" : ""}`);
  lines.push("_(Final amount to be confirmed by MBA CAKE WALE)_");
  lines.push("");

  if (details.method === "delivery") {
    lines.push("*Order type:* Home Delivery");
    lines.push(`*Delivery address:* ${details.address?.trim() ?? ""}`);
    if (details.landmark?.trim()) lines.push(`*Landmark:* ${details.landmark.trim()}`);
    lines.push(
      charged
        ? `_${SMALL_CAKES_LABEL} have a delivery charge (no free delivery). Please confirm delivery for my address._`
        : `_${siteConfig.delivery.summary} (T&C apply). Please confirm delivery for my address._`,
    );
  } else {
    lines.push("*Order type:* Pickup from outlet");
    if (details.pickupOutlet) lines.push(`*Pickup outlet:* ${details.pickupOutlet}`);
  }

  lines.push(`*Preferred date:* ${formatDisplayDate(details.date)}`);
  lines.push(`*Preferred time:* ${formatDisplayTime(details.time)}`);
  if (details.notes?.trim()) {
    lines.push("");
    lines.push(`*Notes:* ${details.notes.trim()}`);
  }
  lines.push("");
  lines.push("Please confirm my order. Thank you!");
  return lines.join("\n");
}

export interface EnquiryDetails {
  name: string;
  phone: string;
  email?: string;
  topic: string;
  message: string;
}

export function buildEnquiryMessage(details: EnquiryDetails): string {
  const lines = [
    `*Business Enquiry – ${siteConfig.name}*`,
    "",
    `*Name:* ${details.name.trim()}`,
    `*Phone:* +91 ${details.phone}`,
  ];
  if (details.email?.trim()) lines.push(`*Email:* ${details.email.trim()}`);
  lines.push(`*Topic:* ${details.topic}`);
  lines.push("");
  lines.push(details.message.trim());
  return lines.join("\n");
}
