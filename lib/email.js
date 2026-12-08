import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendPriceDropAlert(
  userEmail,
  product,
  oldPrice,
  newPrice
) {
    try {
        const priceDrop = oldPrice - newPrice;
        const percentageDrop = ((priceDrop / oldPrice) * 100).toFixed(1);
    } catch (error) {
        
    }
}