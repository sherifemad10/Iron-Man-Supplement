import { createServerFn } from "@tanstack/react-start";

const ADMIN_EMAIL = "ironManadmin@gmail.com";
const ADMIN_PASSWORD = "IronMan.S";

/**
 * Idempotently ensures the configured admin user exists.
 * Safe to call from the public admin login page once.
 * Only ever creates the ONE hardcoded admin account.
 */
export const ensureAdminUser = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  // check if already exists
  const { data: existing } = await supabaseAdmin
    .from("user_roles")
    .select("user_id")
    .eq("role", "admin")
    .limit(1)
    .maybeSingle();
  if (existing) return { created: false };

  // create the user (trigger will assign admin role based on email)
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
  });
  if (error) {
    // user might already exist in auth but role missing - grant it
    const { data: list } = await supabaseAdmin.auth.admin.listUsers();
    const u = list?.users?.find((x) => x.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase());
    if (u) {
      await supabaseAdmin.from("user_roles").insert({ user_id: u.id, role: "admin" });
      return { created: false, granted: true };
    }
    throw new Error(error.message);
  }
  if (data.user) {
    await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: data.user.id, role: "admin" })
      .then(() => {});
  }
  return { created: true };
});