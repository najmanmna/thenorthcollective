"use server";

import { escapeHtml, getResendClient, NOTIFICATION_FROM, NOTIFICATION_TO } from "@/lib/email/client";
import { renderAdminEmailLayout, renderDetailsTable, renderHeading, renderParagraph } from "@/lib/email/template";

export async function submitContactForm(input: {
  name: string;
  email: string;
  message: string;
}) {
  try {
    const bodyHtml = [
      renderHeading("New Contact Message"),
      renderDetailsTable([
        { label: "Name", value: escapeHtml(input.name) },
        { label: "Email", value: escapeHtml(input.email) },
      ]),
      renderParagraph(`<strong>Message:</strong><br/>${escapeHtml(input.message)}`),
    ].join("");

    await getResendClient().emails.send({
      from: NOTIFICATION_FROM,
      to: NOTIFICATION_TO,
      replyTo: input.email,
      subject: `New Contact Message from ${input.name}`,
      html: renderAdminEmailLayout({
        preheader: `New message from ${input.name}`,
        bodyHtml,
      }),
    });
    return { success: true as const };
  } catch (error) {
    console.error("Failed to send contact form email:", error);
    return { success: false as const };
  }
}
