
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// ==========================================
// ADMIN / STAFF LOGIN
// ==========================================

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(
    formData.get("password") ?? ""
  );

  // Validate login fields
  if (!email || !password) {
    redirect("/login?error=missing");
  }

  const supabase = await createClient();

  // Step 1: Authenticate with Supabase
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (authError || !authData.user) {
    console.error("LOGIN ERROR:", {
      code: authError?.code,
      status: authError?.status,
      message: authError?.message,
    });

    redirect("/login?error=invalid");
  }

  // Step 2: Verify authenticated user
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    console.error(
      "USER VERIFICATION ERROR:",
      userError?.message
    );

    await supabase.auth.signOut();
    redirect("/login?error=invalid");
  }

  const user = userData.user;

  // Step 3: Retrieve administrator/staff profile
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", user.id)
      .maybeSingle();

  // Temporary diagnostics
  console.log("ADMIN AUTH DEBUG:", {
    userId: user.id,
    userEmail: user.email,
    profileFound: Boolean(profile),
    profileRole: profile?.role ?? null,
    profileError: profileError
      ? {
          code: profileError.code,
          message: profileError.message,
          details: profileError.details,
        }
      : null,
  });

  // Step 4: Handle database errors
  if (profileError) {
    await supabase.auth.signOut();
    redirect("/login?error=profile");
  }

  // Step 5: Check whether account has a profile
  if (!profile) {
    await supabase.auth.signOut();
    redirect("/login?error=unauthorized");
  }

  // Step 6: Verify account role
  if (
    profile.role !== "admin" &&
    profile.role !== "staff"
  ) {
    await supabase.auth.signOut();
    redirect("/login?error=unauthorized");
  }

  // Step 7: Successful login
  redirect("/dashboard");
}

// ==========================================
// ADMIN / STAFF LOGOUT
// ==========================================

export async function logout() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("LOGOUT ERROR:", error.message);
  }

  redirect("/login");
}
