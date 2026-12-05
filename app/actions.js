"use server"

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";


export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath("/");
    redirect("/");
}


export async function addProduct(formData){
    const url = formData.get("url");

    if(!url){
        throw new Error("URL is required");
    }
}