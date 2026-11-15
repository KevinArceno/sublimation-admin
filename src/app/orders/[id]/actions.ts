
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function advanceStatus(formData: FormData) {
  const orderId = String(formData.get("order_id") ?? "");

  // Validate the order UUID
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(orderId)) {
    redirect("/orders");
  }

  const supabase = await createClient();

  // Check Supabase authentication
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    redirect("/login");
  }

  // SQL function handles the role check,
  // the allowed next stage, and history insertion.
  const { error } = await supabase.rpc(
    "advance_production_status",
    {
      p_order_id: orderId,
    }
  );

  if (error) {
    console.error("PRODUCTION UPDATE ERROR:", {
      code: error.code,
      message: error.message,
    });

    redirect(`/orders/${orderId}?error=update`);
  }

  // Refresh order information
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath("/dashboard");

  redirect(`/orders/${orderId}?updated=1`);
}
