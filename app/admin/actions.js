"use server";

import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function signIn(formData) {
  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password || email.length > 320 || password.length > 1024) {
    redirect("/admin/login?error=acceso");
  }

  const supabase = await createClient();
  if (!supabase) redirect("/admin/login?error=configuracion");
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error || !data.user) redirect("/admin/login?error=acceso");

  const { data: admin, error: adminError } = await supabase
    .from("admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (adminError || !admin) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/admin/login?error=acceso");
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
