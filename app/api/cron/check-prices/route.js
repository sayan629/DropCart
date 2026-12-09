
import { sendPriceDropAlert } from "@/lib/email";
import { scrapeProduct } from "@/lib/firecrawl";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

function parsePrice(value) {
  if (value === null || value === undefined || value === "") {
    return NaN;
  }

  const normalized = String(value).replace(/[^0-9.-]/g, "");
  return Number(normalized);
}

export async function POST(request) {
  try {
    // -----------------------------------------
    // 1. AUTHENTICATION
    // -----------------------------------------

    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // -----------------------------------------
    // 2. ENVIRONMENT VALIDATION
    // -----------------------------------------

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Supabase environment variables are missing.");
    }

    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
      throw new Error("Resend environment variables are missing.");
    }

    // -----------------------------------------
    // 3. SUPABASE ADMIN CLIENT
    // -----------------------------------------

    const supabase = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // -----------------------------------------
    // 4. FETCH PRODUCTS
    // -----------------------------------------

    const {
      data: products,
      error: productsError,
    } = await supabase
      .from("products")
      .select("*");

    if (productsError) {
      throw productsError;
    }

    console.log(`Found ${products.length} products to check.`);

    const results = {
      total: products.length,
      updated: 0,
      failed: 0,
      priceChanges: 0,
      alertsSent: 0,
      alertFailures: 0,
    };

    // -----------------------------------------
    // 5. PROCESS EACH PRODUCT
    // -----------------------------------------

    for (const product of products) {
      try {
        console.log("Checking product:", {
          id: product.id,
          name: product.name,
          url: product.url,
        });

        // Scrape current retailer price
        const productData = await scrapeProduct(product.url);

        if (
          !productData ||
          productData.currentPrice === null ||
          productData.currentPrice === undefined ||
          productData.currentPrice === ""
        ) {
          throw new Error("Scraper did not return a product price.");
        }

        const newPrice = parsePrice(productData.currentPrice);
        const oldPrice = parsePrice(product.current_price);

        if (!Number.isFinite(newPrice) || newPrice <= 0) {
          throw new Error(
            `Invalid scraped price: ${productData.currentPrice}`
          );
        }

        if (!Number.isFinite(oldPrice) || oldPrice <= 0) {
          throw new Error(
            `Invalid existing database price: ${product.current_price}`
          );
        }

        const priceChanged = oldPrice !== newPrice;
        const priceDropped = newPrice < oldPrice;

        const updatedProduct = {
          ...product,
          name: productData.productName || product.name,
          image_url: productData.productImageUrl || product.image_url,
          currency: productData.currencyCode || product.currency,
        };

        // -------------------------------------
        // 6. PRICE DROP DETECTED
        // -------------------------------------

        if (priceDropped) {
          console.log("PRICE DROP DETECTED:", {
            productId: product.id,
            oldPrice,
            newPrice,
            savings: oldPrice - newPrice,
          });

          // Get product owner's email
          const {
            data: userData,
            error: userError,
          } = await supabase.auth.admin.getUserById(product.user_id);

          if (userError) {
            throw new Error(
              `User lookup failed: ${userError.message}`
            );
          }

          const userEmail = userData?.user?.email;

          if (!userEmail) {
            throw new Error(
              `No email address found for user ${product.user_id}`
            );
          }

          console.log("Sending price-drop email to:", userEmail);

          // Send email before updating the stored price.
          // If sending fails, the next cron run can retry
          // using the old database price.
          const emailResult = await sendPriceDropAlert(
            userEmail,
            updatedProduct,
            oldPrice,
            newPrice
          );

          console.log("RESEND RESULT:", emailResult);

          if (!emailResult?.success) {
            results.alertFailures++;

            throw new Error(
              emailResult?.error ||
              emailResult?.message ||
              "Price-drop email could not be sent."
            );
          }

          results.alertsSent++;

          console.log("PRICE DROP EMAIL ACCEPTED BY RESEND:", {
            productId: product.id,
            recipient: userEmail,
          });
        }

        // -------------------------------------
        // 7. UPDATE PRODUCT
        // -------------------------------------

        const {
          error: updateError,
        } = await supabase
          .from("products")
          .update({
            current_price: newPrice,
            currency: updatedProduct.currency,
            name: updatedProduct.name,
            image_url: updatedProduct.image_url,
            updated_at: new Date().toISOString(),
          })
          .eq("id", product.id);

        if (updateError) {
          throw new Error(
            `Product update failed: ${updateError.message}`
          );
        }

        // -------------------------------------
        // 8. SAVE PRICE HISTORY
        // -------------------------------------

        if (priceChanged) {
          const {
            error: historyError,
          } = await supabase
            .from("price_history")
            .insert({
              product_id: product.id,
              price: newPrice,
              currency: updatedProduct.currency,
            });

          if (historyError) {
            throw new Error(
              `Price history insertion failed: ${historyError.message}`
            );
          }

          results.priceChanges++;
        }

        results.updated++;

        console.log("PRODUCT CHECK COMPLETED:", {
          productId: product.id,
          oldPrice,
          newPrice,
          priceChanged,
          priceDropped,
        });

      } catch (error) {
        results.failed++;

        console.error(
          `ERROR PROCESSING PRODUCT ${product.id}:`,
          error
        );
      }
    }

    // -----------------------------------------
    // 9. FINAL RESPONSE
    // -----------------------------------------

    console.log("CRON JOB COMPLETED:", results);

    return NextResponse.json({
      success: results.failed === 0,
      message:
        results.failed === 0
          ? "Price check completed successfully."
          : "Price check completed with some failures.",
      results,
    });

  } catch (error) {
    console.error("CRON JOB ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}

// -------------------------------------------
// GET HEALTH CHECK
// -------------------------------------------

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "DropCart price-check endpoint is working. Use POST to trigger.",
  });
}
