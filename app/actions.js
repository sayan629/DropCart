"use server"

import { scrapeProduct } from "@/lib/firecrawl";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";


export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath("/");
    redirect("/");
}



export async function addProduct(formData) {
  const url = formData.get("url");

  if (!url) {
    return { error: "URL is required" };
  }

  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { error: "Not authenticated" };
    }

    const productData = await scrapeProduct(url);

    if (!productData.productName || productData.currentPrice == null) {
      console.log(productData, "productData");
      return { error: "Failed to extract product data from URL" };
    }

    const newPrice = Number(productData.currentPrice);
    const currency = productData.currencyCode || "INR";

    if (!Number.isFinite(newPrice) || newPrice <= 0) {
      return { error: "Invalid product price extracted" };
    }

    // Check whether the product already exists
    const { data: existingProduct, error: lookupError } = await supabase
      .from("products")
      .select("id, current_price")
      .eq("user_id", user.id)
      .eq("url", url)
      .maybeSingle();

    if (lookupError) throw lookupError;

    const isUpdate = !!existingProduct;

    // Insert or update the product
    const { data: product, error: productError } = await supabase
      .from("products")
      .upsert(
        {
          user_id: user.id,
          url,
          name: productData.productName,
          current_price: newPrice,
          currency,
          image_url: productData.productImageUrl,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,url",
          ignoreDuplicates: false,
        }
      )
      .select()
      .single();

    if (productError) throw productError;

    // Add initial history or record a changed price
    const shouldAddHistory =
      !isUpdate || Number(existingProduct.current_price) !== newPrice;

    if (shouldAddHistory) {
      const { error: historyError } = await supabase
        .from("price_history")
        .insert({
          product_id: product.id,
          price: newPrice,
          currency,
        });

      if (historyError) {
        console.error("Price history insertion error:", historyError);
        throw historyError;
      }
    }

    revalidatePath("/");

    return {
      success: true,
      product,
      message: isUpdate
        ? "Product updated successfully"
        : "Product added successfully",
    };
  } catch (error) {
    console.error("Error adding product:", error);

    return {
      error: error.message || "An error occurred while adding the product",
    };
  }
}



export async function deleteProduct(productId) {
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) throw error;

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
}


export async function getProducts() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Get products error:", error);
    return [];
  }
}

export async function getPriceHistory(productId) {
  try {
    const supabase = await createClient();
     console.log("Fetching price history for:", productId);
    const { data, error } = await supabase
      .from("price_history")
      .select("*")
      .eq("product_id", productId)
      .order("checked_at", { ascending: true });

    if (error) {
      console.error("Supabase price history error:", error);
      throw error;
    }
  console.log("Fetched price history:", data);
    return data || [];
  } catch (error) {
    console.error("Get price history error:", error);
    return [];
  }
}