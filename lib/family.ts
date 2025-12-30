import { supabase } from "./supabase";

/*
  Family roles:
  - owner
  - member
  - viewer
*/

export async function ensureOwner(familyId: string, userId: string) {
  const { data } = await supabase
    .from("family_members")
    .select("role")
    .eq("family_id", familyId)
    .eq("user_id", userId)
    .single();

  if (!data) {
    await supabase.from("family_members").insert({
      family_id: familyId,
      user_id: userId,
      role: "owner",
    });
  }
}

export async function getRole(
  familyId: string,
  userId: string
): Promise<"owner" | "member" | "viewer"> {
  const { data } = await supabase
    .from("family_members")
    .select("role")
    .eq("family_id", familyId)
    .eq("user_id", userId)
    .single();

  return (data?.role ?? "viewer") as any;
}

export async function inviteMember(
  familyId: string,
  email: string,
  role: "member" | "viewer"
) {
  await supabase.from("family_invites").insert({
    family_id: familyId,
    email,
    role,
  });
}

export async function acceptInvite(email: string, userId: string) {
  const { data } = await supabase
    .from("family_invites")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  if (!data) return;

  await supabase.from("family_members").insert({
    family_id: data.family_id,
    user_id: userId,
    role: data.role,
  });

  await supabase.from("family_invites").delete().eq("id", data.id);
}
