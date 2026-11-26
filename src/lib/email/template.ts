import "server-only";

// Email HTML has to be old-school: inline styles only, table layout, no
// flexbox/grid, web fonts unreliable — most clients (Outlook, Gmail app)
// strip <style> blocks and ignore modern CSS. This keeps every transactional
// email consistently branded without depending on any of that.

const COLORS = {
  ink: "#1a1815",
  bronze: "#8c6d3f",
  ivory: "#f6e5d2",
  stone: "#8c8479",
  surface: "#ffffff",
};

const FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const LOGO_URL = "https://northcollectivestore.com/North%20Collective%20Logo%20copy.png";

export function renderEmailLayout({
  preheader,
  bodyHtml,
}: {
  preheader: string;
  bodyHtml: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The North Collective</title>
  </head>
  <body style="margin:0; padding:0; background-color:${COLORS.ivory}; font-family:${FONT_STACK};">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0;">${preheader}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${COLORS.ivory};">
      <tr>
        <td align="center" style="padding: 32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; background-color:${COLORS.surface};">
            <tr>
              <td align="center" style="padding: 32px 32px 24px; border-bottom: 1px solid #e8ddd0;">
                <img src="${LOGO_URL}" alt="The North Collective" width="48" height="48" style="display:block; width:48px; height:48px;" />
                <div style="margin-top:10px; font-size:14px; font-weight:700; letter-spacing:2px; color:${COLORS.ink}; text-transform:uppercase;">
                  The North Collective
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding: 24px 32px; border-top: 1px solid #e8ddd0;" align="center">
                <p style="margin:0; font-size:11px; letter-spacing:1px; color:${COLORS.stone}; text-transform:uppercase;">
                  Curated Global Finds, Sourced from Canada
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`.trim();
}

// Simpler shell for internal/admin notifications — no logo (the recipient
// already knows what business this is), just a plain text label up top and
// a "system-generated" disclaimer instead of the customer-facing tagline.
export function renderAdminEmailLayout({
  preheader,
  bodyHtml,
}: {
  preheader: string;
  bodyHtml: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The North Collective</title>
  </head>
  <body style="margin:0; padding:0; background-color:${COLORS.ivory}; font-family:${FONT_STACK};">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0;">${preheader}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${COLORS.ivory};">
      <tr>
        <td align="center" style="padding: 32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px; background-color:${COLORS.surface};">
            <tr>
              <td style="padding: 24px 32px; border-bottom: 1px solid #e8ddd0;">
                <span style="font-size:12px; font-weight:700; letter-spacing:2px; color:${COLORS.ink}; text-transform:uppercase;">
                  The North Collective
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px;">
                ${bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding: 20px 32px; border-top: 1px solid #e8ddd0;">
                <p style="margin:0; font-size:11px; color:${COLORS.stone};">
                  This is a system-generated notification. No reply necessary.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`.trim();
}

export function renderHeading(text: string): string {
  return `<h1 style="margin:0 0 16px; font-size:22px; line-height:1.3; color:${COLORS.ink}; font-weight:700;">${text}</h1>`;
}

export function renderParagraph(html: string): string {
  return `<p style="margin:0 0 16px; font-size:14px; line-height:1.6; color:${COLORS.ink};">${html}</p>`;
}

export function renderReferenceBadge(label: string, value: string): string {
  return `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin: 4px 0 20px;">
  <tr>
    <td style="background-color:${COLORS.ivory}; border-left: 3px solid ${COLORS.bronze}; padding: 10px 16px;">
      <span style="font-size:10px; letter-spacing:1.5px; color:${COLORS.stone}; text-transform:uppercase;">${label}</span><br/>
      <span style="font-size:18px; font-weight:700; color:${COLORS.ink};">${value}</span>
    </td>
  </tr>
</table>`;
}

export function renderDetailsTable(rows: { label: string; value: string }[]): string {
  const rowsHtml = rows
    .map(
      ({ label, value }) => `
    <tr>
      <td style="padding: 8px 0; font-size:12px; color:${COLORS.stone}; width:120px; vertical-align:top;">${label}</td>
      <td style="padding: 8px 0; font-size:13px; color:${COLORS.ink};">${value}</td>
    </tr>`
    )
    .join("");

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e8ddd0; border-bottom:1px solid #e8ddd0; margin-bottom:20px;">${rowsHtml}</table>`;
}

export function renderButton(label: string, href: string): string {
  return `
<table role="presentation" cellpadding="0" cellspacing="0" style="margin: 8px 0;">
  <tr>
    <td style="background-color:${COLORS.bronze};">
      <a href="${href}" target="_blank" style="display:inline-block; padding: 14px 32px; font-size:12px; font-weight:700; letter-spacing:1.5px; color:${COLORS.surface}; text-decoration:none; text-transform:uppercase;">
        ${label}
      </a>
    </td>
  </tr>
</table>`;
}

export { COLORS };
