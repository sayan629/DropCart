
import { Resend } from "resend";
import { readFile } from "node:fs/promises";
import path from "node:path";

const resend = new Resend(process.env.RESEND_API_KEY);

// ------------------------------------------
// HELPERS
// ------------------------------------------

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function safeHttpUrl(value) {
  try {
    const url = new URL(value);

    if (!["https:", "http:"].includes(url.protocol)) {
      return null;
    }

    return escapeHtml(url.href);
  } catch {
    return null;
  }
}

// ------------------------------------------
// PREMIUM DROPCART EMAIL TEMPLATE
// ------------------------------------------

function priceDropEmail({
  product,
  percentageDrop,
  oldPrice,
  newPrice,
  priceDrop,
}) {
  const appUrl = safeHttpUrl(process.env.NEXT_PUBLIC_APP_URL);

  const productName = escapeHtml(product.name);
  const currency = escapeHtml(product.currency || "INR");
  const productUrl = safeHttpUrl(product.url);

  const imageUrl = product.image_url
    ? safeHttpUrl(product.image_url)
    : null;

  const year = new Date().getFullYear();

  return `
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>DropCart - Price Drop Alert</title>
</head>

<body style="
  margin:0;
  padding:0;
  background:#F3F4F6;
  font-family:Arial,Helvetica,sans-serif;
  color:#171923;
">

<table role="presentation" width="100%" cellspacing="0"
  cellpadding="0" border="0" style="background:#F3F4F6;">

<tr>
<td align="center" style="padding:35px 12px;">

<table role="presentation" width="100%" cellspacing="0"
  cellpadding="0" border="0"
  style="
    max-width:600px;
    background:#FFFFFF;
    border-radius:16px;
    overflow:hidden;
  ">

<!-- ================================= -->
<!-- BRAND HEADER -->
<!-- ================================= -->

<tr>
<td align="center"
  style="background:#080808;padding:30px 20px;">

  <img
    src="cid:dropcart-header-logo"
    alt="DropCart Logo"
    width="220"
    style="
      display:block;
      width:220px;
      max-width:100%;
      height:auto;
      border:0;
      margin:0 auto 20px;
    "
  />

  <p style="
    margin:15px 0 8px;
    color:#FFB18D;
    font-size:11px;
    letter-spacing:3px;
    font-weight:bold;
  ">
    YOUR PERSONAL PRICE TRACKER
  </p>

  <h2 style="
    margin:12px 0;
    color:#FFFFFF;
    font-size:30px;
    line-height:1.2;
  ">
    IT'S FINALLY DROPPED!
  </h2>

  <div style="
    display:inline-block;
    background:#3B2924;
    border-radius:30px;
    padding:9px 22px;
    margin-top:12px;
  ">
    <span style="
      color:#FF8547;
      font-size:22px;
      font-weight:bold;
    ">
      ${percentageDrop}% PRICE DROP
    </span>
  </div>

</td>
</tr>

<!-- ================================= -->
<!-- MAIN CONTENT -->
<!-- ================================= -->

<tr>
<td style="padding:32px 28px;">

  <p style="
    margin:0 0 8px;
    color:#8B8D98;
    font-size:12px;
    letter-spacing:1px;
    font-weight:bold;
  ">
    GOOD NEWS! YOUR WATCHLIST PAID OFF.
  </p>

  <h2 style="
    margin:0 0 22px;
    font-size:23px;
    line-height:1.4;
    color:#171923;
  ">
    ${productName}
  </h2>

  <!-- PRODUCT IMAGE -->

  ${
    imageUrl
      ? `
        <table role="presentation" width="100%"
          cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="
              padding:15px;
              background:#F8F8FA;
              border-radius:12px;
            ">
              <img
                src="${imageUrl}"
                alt="${productName}"
                width="200"
                style="
                  display:block;
                  width:200px;
                  max-width:100%;
                  height:auto;
                  border:0;
                "
              />
            </td>
          </tr>
        </table>
      `
      : ""
  }

  <!-- PRICE COMPARISON -->

  <table role="presentation" width="100%"
    cellspacing="0" cellpadding="0"
    style="margin-top:25px;">

    <tr>

      <td width="50%" style="
        padding:14px;
        background:#F5F5F7;
        border-radius:10px;
      ">
        <p style="margin:0;color:#8B8D98;font-size:12px;">
          PREVIOUS PRICE
        </p>

        <p style="
          margin:8px 0 0;
          color:#92929B;
          font-size:21px;
          text-decoration:line-through;
        ">
          ${currency} ${formatPrice(oldPrice)}
        </p>
      </td>

      <td width="10"></td>

      <td width="50%" style="
        padding:14px;
        background:#FFF0E8;
        border-radius:10px;
      ">
        <p style="margin:0;color:#C44B16;font-size:12px;">
          NEW PRICE
        </p>

        <p style="
          margin:8px 0 0;
          color:#FA5D19;
          font-size:23px;
          font-weight:bold;
        ">
          ${currency} ${formatPrice(newPrice)}
        </p>
      </td>

    </tr>
  </table>

  <!-- SAVINGS -->

  <table role="presentation" width="100%"
    cellspacing="0" cellpadding="0"
    style="
      margin-top:20px;
      background:#EAF8EF;
      border-radius:12px;
    ">

    <tr>
      <td align="center" style="padding:20px;">

        <p style="
          margin:0;
          color:#168344;
          font-size:12px;
          font-weight:bold;
          letter-spacing:1px;
        ">
          YOUR TOTAL SAVINGS
        </p>

        <p style="
          margin:8px 0 0;
          color:#168344;
          font-size:30px;
          font-weight:bold;
        ">
          ${currency} ${formatPrice(priceDrop)}
        </p>

        <p style="
          margin:5px 0 0;
          color:#42875C;
          font-size:12px;
        ">
          That's money staying in your pocket!
        </p>

      </td>
    </tr>
  </table>

  <!-- CTA BUTTON -->

  <table role="presentation" width="100%"
    cellspacing="0" cellpadding="0"
    style="margin-top:30px;">

    <tr>
      <td align="center">

        ${
          productUrl
            ? `
              <a href="${productUrl}"
                style="
                  display:inline-block;
                  background:#FA5D19;
                  color:#FFFFFF;
                  text-decoration:none;
                  padding:16px 35px;
                  border-radius:9px;
                  font-size:16px;
                  font-weight:bold;
                ">
                GRAB THIS DEAL NOW →
              </a>
            `
            : `
              <p style="color:#92929B;font-size:13px;">
                Product link currently unavailable.
              </p>
            `
        }

      </td>
    </tr>
  </table>

  <p style="
    margin:18px 0 0;
    text-align:center;
    color:#92929B;
    font-size:12px;
    line-height:1.6;
  ">
    Prices may change at any time.
    Verify the current price on the retailer's website.
  </p>

</td>
</tr>

<!-- ================================= -->
<!-- FOOTER -->
<!-- ================================= -->

<tr>
<td align="center"
  style="background:#080808;padding:28px 20px;">

  <img
    src="cid:dropcart-footer-logo"
    alt="DropCart"
    width="135"
    style="
      display:block;
      width:135px;
      max-width:100%;
      height:auto;
      border:0;
      margin:0 auto 12px;
    "
  />

  <p style="
    margin:10px 0;
    color:#B0B2BD;
    font-size:12px;
  ">
    Track smart. Shop smarter. Save more.
  </p>

  ${
    appUrl
      ? `
        <a href="${appUrl}"
          style="
            color:#FF8547;
            text-decoration:none;
            font-size:13px;
            font-weight:bold;
          ">
          VIEW MY TRACKED PRODUCTS
        </a>
      `
      : ""
  }

  <p style="
    margin:22px 0 0;
    color:#777B88;
    font-size:11px;
    line-height:1.6;
  ">
    You're receiving this email because
    you're tracking this product on DropCart.
    <br>
    © ${year} DropCart. All rights reserved.
  </p>

</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>
`;
}

// ==========================================
// SEND PRICE DROP ALERT
// ==========================================

export async function sendPriceDropAlert(
  userEmail,
  product,
  oldPrice,
  newPrice
) {
  try {
    // ENVIRONMENT VALIDATION

    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is missing.");
    }

    if (!process.env.RESEND_FROM_EMAIL) {
      throw new Error("RESEND_FROM_EMAIL is missing.");
    }

    if (!userEmail || !product?.name || !product?.url) {
      throw new Error("Missing recipient or product information.");
    }

    // PRICE VALIDATION

    const previousPrice = Number(oldPrice);
    const currentPrice = Number(newPrice);

    if (
      !Number.isFinite(previousPrice) ||
      !Number.isFinite(currentPrice) ||
      previousPrice <= 0 ||
      currentPrice < 0
    ) {
      throw new Error("Invalid product prices.");
    }

    // NO PRICE DROP = NO EMAIL

    if (currentPrice >= previousPrice) {
      return {
        success: false,
        message: "No price drop detected.",
      };
    }

    // CALCULATE SAVINGS

    const priceDrop = previousPrice - currentPrice;

    const percentageDrop = (
      (priceDrop / previousPrice) * 100
    ).toFixed(1);

    // GENERATE EMAIL HTML

    const html = priceDropEmail({
      product,
      percentageDrop,
      oldPrice: previousPrice,
      newPrice: currentPrice,
      priceDrop,
    });

    // LOAD ORIGINAL LOCAL LOGO

    const logoPath = path.join(
      process.cwd(),
      "public",
      "logo.png"
    );

    const logoBuffer = await readFile(logoPath);

    // SEND EMAIL WITH TWO SEPARATE INLINE LOGO REFERENCES

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: userEmail,
      subject: `🎉 Price Drop Alert: ${product.name}`,
      html,

      attachments: [
        {
          filename: "dropcart-header.png",
          content: logoBuffer,
          contentType: "image/png",
          contentId: "dropcart-header-logo",
        },
        {
          filename: "dropcart-footer.png",
          content: logoBuffer,
          contentType: "image/png",
          contentId: "dropcart-footer-logo",
        },
      ],
    });

    if (error) {
      console.error("Resend Error:", error);

      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      data,
      message: "Price drop email sent successfully.",
    };

  } catch (error) {
    console.error("Price Drop Email Error:", error);

    return {
      success: false,
      error: error.message,
    };
  }
}
