
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createOrder(formData: FormData) {
  const supabase = await createClient();

  // Verify the signed-in user.
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    redirect("/login");
  }

  const text = (name: string) =>
    String(formData.get(name) ?? "").trim();

  const customerName = text("customer_name");
  const customerPhone = text("customer_phone");
  const customerAddress = text("customer_address");
  const productName = text("product_name");
  const description = text("description");
  const size = text("size");
  const quantityText = text("quantity");
  const priceText = text("unit_price");
  const dueDate = text("due_date");

  const quantity = Number(quantityText);
  const price = Number(priceText);

  // Validate data on the server.
  if (
    !customerName ||
    !productName ||
    !quantityText ||
    !priceText ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > 100000 ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 9999999 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)
  ) {
    redirect("/orders/new?error=invalid");
  }

  // Database function handles staff authorization
  // and saves all related records atomically.
  const { data, error } = await supabase.rpc(
    "create_sublimation_order",
    {
      p_customer_name: customerName,
      p_customer_phone: customerPhone,
      p_customer_address: customerAddress,
      p_product_name: productName,
      p_description: description,
      p_size: size,
      p_quantity: quantity,
      p_unit_price: price,
      p_due_date: dueDate,
    }
  );

  if (error || !data?.order_number) {
    console.error("CREATE ORDER ERROR:", {
      code: error?.code,
      message: error?.message,
    });

    redirect("/orders/new?error=save");
  }

  revalidatePath("/dashboard");
  revalidatePath("/orders");

  redirect("/orders?created=1");
}
