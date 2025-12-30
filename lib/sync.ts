import { supabase } from "./supabase";

export async function syncUp(books: any[]) {
  try {
    await supabase.from("books").upsert(books);
  } catch (e) {
    console.log("Sync up failed", e);
  }
}

export async function syncDown() {
  try {
    const { data } = await supabase.from("books").select("*");
    return data || [];
  } catch (e) {
    console.log("Sync down failed", e);
    return [];
  }
}
