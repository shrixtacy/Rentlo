const GRADIENT_BAR_HEIGHTS = [92, 74, 58, 44, 34, 28, 34, 44, 58, 74, 92];

function renderGradientBarsRow() {
  const cells = GRADIENT_BAR_HEIGHTS.map(
    (h) => `
      <td valign="bottom" style="width:9.09%;height:56px;padding:0 1px;">
        <div style="height:${Math.round((h / 100) * 56)}px;background:linear-gradient(to top,#DBFA52 0%,rgba(219,250,82,0.12) 100%);border-radius:4px 4px 0 0;"></div>
      </td>`
  ).join('');

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin-top:24px;">
      <tr>${cells}</tr>
    </table>`;
}

function wrapRentloEmail({ preheader, badge, title, bodyHtml }) {
  return `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F4EE;font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111311;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F4F4EE;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background-color:#111311;border-radius:26px;overflow:hidden;box-shadow:0 16px 40px rgba(17,19,17,0.16);">
          <tr>
            <td style="padding:28px 28px 16px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <span style="font-size:24px;font-weight:800;letter-spacing:-0.03em;color:#FFFFFF;">Rentlo<span style="color:#DBFA52;">.</span></span>
                  </td>
                  <td align="right">
                    <span style="display:inline-block;background-color:#DBFA52;color:#111311;font-size:11px;font-weight:800;padding:5px 12px;border-radius:999px;text-transform:uppercase;letter-spacing:0.06em;">${badge}</span>
                  </td>
                </tr>
              </table>

              <h1 style="margin:22px 0 10px 0;font-size:22px;line-height:1.25;font-weight:800;color:#FFFFFF;">${title}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:0;">
              ${renderGradientBarsRow()}
            </td>
          </tr>
        </table>

        <p style="margin:16px 0 0 0;font-size:11px;color:#6B6E68;text-align:center;">
          Rentlo · Borrow &amp; Lend Nearby · Verified Neighborhood Rentals
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildOtpEmailHtml({ otp }) {
  return wrapRentloEmail({
    preheader: `Your Rentlo verification code is ${otp}. Valid for 10 minutes.`,
    badge: 'One-Time Passcode',
    title: 'Sign in to Rentlo',
    bodyHtml: `
      <p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.78);">
        Use the 6-digit code below to verify your email and jump back into your neighborhood marketplace.
      </p>
      <div style="background-color:#1D201D;border:1px solid rgba(219,250,82,0.35);border-radius:18px;padding:18px;text-align:center;margin:0 0 18px 0;">
        <span style="font-family:monospace;font-size:32px;font-weight:800;letter-spacing:0.28em;color:#DBFA52;">${otp}</span>
      </div>
      <p style="margin:0;font-size:12px;line-height:1.5;color:rgba(255,255,255,0.58);">
        Expires in <strong style="color:#FFFFFF;">10 minutes</strong>. If you didn&apos;t request this code, you can safely ignore this email.
      </p>
    `,
  });
}

export function buildWelcomeEmailHtml({ name, userCode, appUrl = 'https://rentlo-app.vercel.app' }) {
  const firstName = String(name || 'there').split(' ')[0];
  return wrapRentloEmail({
    preheader: `Welcome to Rentlo, ${firstName}! Your neighborhood rental pass is ready.`,
    badge: 'Welcome Pass',
    title: `Welcome to Rentlo, ${firstName}!`,
    bodyHtml: `
      <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:rgba(255,255,255,0.8);">
        You&apos;re officially part of Rentlo — borrow cameras, audio gear, party speakers, and tools from verified neighbors, or host your idle gear to earn daily &amp; monthly.
      </p>
      ${
        userCode
          ? `<div style="background-color:#1D201D;border-radius:14px;padding:12px 16px;margin:0 0 18px 0;">
               <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:rgba(255,255,255,0.55);display:block;">Your Member ID</span>
               <span style="font-family:monospace;font-size:16px;font-weight:800;color:#DBFA52;">${userCode}</span>
             </div>`
          : ''
      }
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 16px 0;">
        <tr>
          <td style="background-color:#DBFA52;border-radius:999px;">
            <a href="${appUrl}" style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:800;color:#111311;text-decoration:none;">
              Open Rentlo App &rarr;
            </a>
          </td>
        </tr>
      </table>
      <p style="margin:0;font-size:12px;line-height:1.5;color:rgba(255,255,255,0.58);">
        Pro tip: Meet in person and scan the owner&apos;s QR pass on handover to earn Leaderboard points &amp; unlock verified reviews.
      </p>
    `,
  });
}
