
import { Firecrawl } from "firecrawl";

const firecrawl = new Firecrawl({
  apiKey: process.env.FIRECRAWL_API_KEY,
});

export async function scrapeProduct(url) {
  try {
    const result = await firecrawl.scrape(url, {
      formats: [
        {
          type: "json",
          prompt:
            "Extract the product name as productName, current selling price as a number as currentPrice, currency code (INR, USD, EUR, etc.) as currencyCode, and product image URL as productImageUrl if available. Return the actual current selling price, not the original or discounted-from price.",
          schema: {
            type: "object",
            properties: {
              productName: {
                type: "string",
              },
              currentPrice: {
                type: "number",
              },
              currencyCode: {
                type: "string",
              },
              productImageUrl: {
                type: "string",
              },
            },
            required: ["productName", "currentPrice"],
          },
        },
      ],
    });

    // Extract structured JSON response
    const extractedData = result.json;

    if (!extractedData || !extractedData.productName) {
      throw new Error("No product data extracted from URL");
    }

    return extractedData;
  } catch (error) {
    console.error("Firecrawl scrape error:", error);

    const message =
      error instanceof Error ? error.message : "Unknown error";

    throw new Error(`Failed to scrape product: ${message}`);
  }
}
