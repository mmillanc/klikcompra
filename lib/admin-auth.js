import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();
  if (!supabase) redirect("/admin/login?error=configuracion");

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/admin/login");

  const { data: admin, error: adminError } = await supabase
    .from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (adminError || !admin) redirect("/admin/login?error=acceso");

  return { supabase, user };
}
