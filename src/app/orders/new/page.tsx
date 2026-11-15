
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createOrder } from "./actions";

type Props = {
  searchParams: Promise<{ error?: string }>;
};

export default async function NewOrderPage({
  searchParams,
}: Props) {
  const supabase = await createClient();

  const { data: userData } =
    await supabase.auth.getUser();

  if (!userData.user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (
    !profile ||
    !["admin", "staff"].includes(profile.role)
  ) {
    redirect("/unauthorized");
  }

  const { error } = await searchParams;

  const inputStyle =
    "w-full rounded-lg border border-slate-300 " +
    "bg-white p-3 text-slate-900";

  const labelStyle =
    "mb-2 block text-sm font-medium text-slate-700";

  return (
    <main className="min-h-screen bg-slate-100 p-5">
      <div className="mx-auto max-w-3xl">

        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-blue-700 hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">
            Create New Order
          </h1>

          <p className="text-slate-500">
            Sublimation Order Management System
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-4 text-red-700"
          >
            {error === "invalid"
              ? "Please check your order details."
              : "Unable to save order. Check the server terminal."}
          </div>
        )}

        <form action={createOrder} className="space-y-6">

          {/* CUSTOMER INFORMATION */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Customer Information
            </h2>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="customer_name"
                  className={labelStyle}
                >
                  Customer Full Name *
                </label>

                <input
                  id="customer_name"
                  name="customer_name"
                  required
                  maxLength={150}
                  placeholder="Juan Dela Cruz"
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="customer_phone"
                  className={labelStyle}
                >
                  Contact Number
                </label>

                <input
                  id="customer_phone"
                  name="customer_phone"
                  type="tel"
                  maxLength={30}
                  placeholder="09XXXXXXXXX"
                  className={inputStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="customer_address"
                  className={labelStyle}
                >
                  Customer Address
                </label>

                <textarea
                  id="customer_address"
                  name="customer_address"
                  rows={2}
                  maxLength={500}
                  placeholder="Barangay, Municipality"
                  className={inputStyle}
                />
              </div>
            </div>
          </section>

          {/* ORDER INFORMATION */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Order Information
            </h2>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="product_name"
                  className={labelStyle}
                >
                  Product *
                </label>

                <select
                  id="product_name"
                  name="product_name"
                  required
                  defaultValue=""
                  className={inputStyle}
                >
                  <option value="" disabled>
                    Select Product
                  </option>
                  <option value="Basketball Jersey">
                    Basketball Jersey
                  </option>
                  <option value="Volleyball Jersey">
                    Volleyball Jersey
                  </option>
                  <option value="Full Sublimation T-Shirt">
                    Full Sublimation T-Shirt
                  </option>
                  <option value="Polo Shirt">
                    Polo Shirt
                  </option>
                  <option value="Uniform">
                    Uniform
                  </option>
                  <option value="Other">
                    Other
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className={labelStyle}
                >
                  Design / Order Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  maxLength={1000}
                  placeholder="Team name, design colors, special instructions..."
                  className={inputStyle}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="size"
                    className={labelStyle}
                  >
                    Size
                  </label>

                  <select
                    id="size"
                    name="size"
                    className={inputStyle}
                  >
                    <option value="Mixed">Mixed Sizes</option>
                    <option value="XS">XS</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="2XL">2XL</option>
                    <option value="3XL">3XL</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="quantity"
                    className={labelStyle}
                  >
                    Quantity *
                  </label>

                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    required
                    min="1"
                    max="100000"
                    step="1"
                    defaultValue="1"
                    className={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="unit_price"
                    className={labelStyle}
                  >
                    Price per Piece (₱) *
                  </label>

                  <input
                    id="unit_price"
                    name="unit_price"
                    type="number"
                    required
                    min="0"
                    max="9999999"
                    step="0.01"
                    placeholder="350.00"
                    className={inputStyle}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="due_date"
                  className={labelStyle}
                >
                  Expected Completion Date *
                </label>

                <input
                  id="due_date"
                  name="due_date"
                  type="date"
                  required
                  className={inputStyle}
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Production Status
            </h2>

            <p className="mt-2 text-slate-600">
              Initial status: Order Received
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Order number and tracking code are generated
              automatically when you save.
            </p>
          </section>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-700 p-4 font-semibold text-white hover:bg-blue-800"
          >
            Save New Order
          </button>

        </form>
      </div>
    </main>
  );
}
