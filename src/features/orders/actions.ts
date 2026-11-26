"use server";

import { escapeHtml, getResendClient, NOTIFICATION_FROM, NOTIFICATION_TO } from "@/lib/email/client";
import {
  renderAdminEmailLayout,
  renderButton,
  renderDetailsTable,
  renderEmailLayout,
  renderHeading,
  renderParagraph,
  renderReferenceBadge,
} from "@/lib/email/template";
import { buildWhatsAppOrderLink, WHATSAPP_BUSINESS_NUMBER } from "@/lib/constants/whatsapp";
import { getSanityWriteClient } from "@/lib/sanity/write-client";
import { formatPrice } from "@/lib/utils";
import type { SubmittedOrder } from "./last-order";

// The WhatsApp handoff is the actual business-critical path here, not these
// records. Sanity and email are independent side effects — either can fail
// without blocking the customer's checkout flow, and one failing shouldn't
// stop the other from being attempted.
export async function submitOrder(order: SubmittedOrder) {
  try {
    await getSanityWriteClient().create({
      _type: "order",
      orderNumber: order.orderNumber,
      customer: order.customer,
      items: order.items.map((item) => ({
        _key: item.productId,
        _type: "orderItem",
        ...item,
      })),
      status: "new",
      submittedAt: order.submittedAt,
    });
  } catch (error) {
    console.error("Failed to save order to Sanity:", error);
  }

  try {
    const subtotal = order.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const itemsHtml = order.items
      .map(
        (item) =>
          `<li style="margin-bottom:4px;">${escapeHtml(item.name)} (${escapeHtml(item.brand)}) &times; ${item.quantity} — ${formatPrice(item.price * item.quantity)}</li>`
      )
      .join("");

    const bodyHtml = [
      renderHeading("New Order Request"),
      renderReferenceBadge("Order Number", order.orderNumber),
      renderDetailsTable([
        { label: "Name", value: escapeHtml(order.customer.name) },
        { label: "Phone", value: escapeHtml(order.customer.phone) },
        { label: "Address", value: escapeHtml(order.customer.address) },
        ...(order.customer.notes
          ? [{ label: "Notes", value: escapeHtml(order.customer.notes) }]
          : []),
      ]),
      `<p style="margin:0 0 8px; font-size:14px; color:#1a1815;"><strong>Items</strong></p><ul style="margin:0 0 16px; padding-left:20px; font-size:13px; color:#1a1815;">${itemsHtml}</ul>`,
      renderParagraph(`<strong>Estimated Total:</strong> ${formatPrice(subtotal)}`),
    ].join("");

    await getResendClient().emails.send({
      from: NOTIFICATION_FROM,
      to: NOTIFICATION_TO,
      subject: `New Order: ${order.orderNumber}`,
      html: renderAdminEmailLayout({
        preheader: `New order ${order.orderNumber} from ${order.customer.name}`,
        bodyHtml,
      }),
    });
  } catch (error) {
    console.error("Failed to send order notification email:", error);
  }

  if (order.customer.email) {
    try {
      const whatsAppLink = buildWhatsAppOrderLink(order.orderNumber);
      const firstName = escapeHtml(order.customer.name.split(" ")[0]);

      const bodyHtml = [
        renderHeading(`Thanks, ${firstName}.`),
        renderParagraph("We've received your order request. Your order number is:"),
        renderReferenceBadge("Order Number", order.orderNumber),
        renderParagraph(
          `If you don't hear back from us, or you'd like to confirm your order sooner, WhatsApp your order number to <strong>${escapeHtml(WHATSAPP_BUSINESS_NUMBER)}</strong>.`
        ),
        whatsAppLink ? renderButton("Message Us on WhatsApp", whatsAppLink) : "",
      ].join("");

      await getResendClient().emails.send({
        from: NOTIFICATION_FROM,
        to: order.customer.email,
        subject: `Order Received — ${order.orderNumber}`,
        html: renderEmailLayout({
          preheader: `Your order ${order.orderNumber} has been received`,
          bodyHtml,
        }),
      });
    } catch (error) {
      console.error("Failed to send order confirmation email to customer:", error);
    }
  }
}
