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
import { buildWhatsAppCustomOrderLink, WHATSAPP_BUSINESS_NUMBER } from "@/lib/constants/whatsapp";
import { getSanityWriteClient } from "@/lib/sanity/write-client";

// Same reasoning as orders: WhatsApp is the real handoff. Sanity and email
// are independent side effects, each logged (not thrown) on failure.
export async function submitCustomOrderRequest(input: {
  requestId: string;
  name: string;
  phone: string;
  email?: string;
  details: string;
  notes?: string;
}) {
  try {
    await getSanityWriteClient().create({
      _type: "customOrderRequest",
      requestId: input.requestId,
      customer: { name: input.name, phone: input.phone, email: input.email },
      details: input.details,
      notes: input.notes,
      status: "new",
      submittedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to save custom order request to Sanity:", error);
  }

  try {
    const bodyHtml = [
      renderHeading("New Custom Order Request"),
      renderReferenceBadge("Request ID", input.requestId),
      renderDetailsTable([
        { label: "Name", value: escapeHtml(input.name) },
        { label: "Phone", value: escapeHtml(input.phone) },
        ...(input.email ? [{ label: "Email", value: escapeHtml(input.email) }] : []),
      ]),
      renderParagraph(`<strong>Looking for:</strong><br/>${escapeHtml(input.details)}`),
      input.notes
        ? renderParagraph(`<strong>Additional notes:</strong><br/>${escapeHtml(input.notes)}`)
        : "",
    ].join("");

    await getResendClient().emails.send({
      from: NOTIFICATION_FROM,
      to: NOTIFICATION_TO,
      subject: `New Custom Order Request: ${input.requestId}`,
      html: renderAdminEmailLayout({
        preheader: `New custom order request ${input.requestId} from ${input.name}`,
        bodyHtml,
      }),
    });
  } catch (error) {
    console.error("Failed to send custom order request email:", error);
  }

  if (input.email) {
    try {
      const whatsAppLink = buildWhatsAppCustomOrderLink(input);
      const firstName = escapeHtml(input.name.split(" ")[0]);

      const bodyHtml = [
        renderHeading(`Thanks, ${firstName}.`),
        renderParagraph("We've received your custom order request. Your request ID is:"),
        renderReferenceBadge("Request ID", input.requestId),
        renderParagraph(
          `If you don't hear back from us, or you'd like to confirm sooner, WhatsApp your request ID to <strong>${escapeHtml(WHATSAPP_BUSINESS_NUMBER)}</strong>.`
        ),
        whatsAppLink ? renderButton("Message Us on WhatsApp", whatsAppLink) : "",
      ].join("");

      await getResendClient().emails.send({
        from: NOTIFICATION_FROM,
        to: input.email,
        subject: `Request Received — ${input.requestId}`,
        html: renderEmailLayout({
          preheader: `Your custom order request ${input.requestId} has been received`,
          bodyHtml,
        }),
      });
    } catch (error) {
      console.error(
        "Failed to send custom order request confirmation email to customer:",
        error
      );
    }
  }
}
