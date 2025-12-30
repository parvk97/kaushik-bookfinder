import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "./supabase";

const FAMILY_KEY = "KBF_FAMILY_ID";

export async function getOrCreateFamily() {
  const cached = await AsyncStorage.getItem(FAMILY_KEY);
  if (cached) return cached;

  const { data, error } = await supabase
    .from("families")
    .insert({})
    .select()
    .single();

  if (error) throw error;

  await AsyncStorage.setItem(FAMILY_KEY, data.id);
  return data.id;
}

export async function syncUp(familyId: string, books: any[]) {
  await supabase
    .from("books")
    .upsert(books.map((b) => ({ ...b, family_id: familyId })));
}

export async function syncDown(familyId: string) {
  const { data } = await supabase
    .from("books")
    .select("*")
    .eq("family_id", familyId);

  return data ?? [];
}
