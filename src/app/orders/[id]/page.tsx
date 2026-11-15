
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { advanceStatus } from "./actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    updated?: string;
    error?: string;
  }>;
};

const stages = [
  { value: "received", label: "Order Received" },
  { value: "designing", label: "Designing" },
  { value: "for_approval", label: "For Customer Approval" },
  { value: "approved", label: "Approved" },
  { value: "printing", label: "Printing" },
  { value: "cutting", label: "Cutting" },
  { value: "sewing", label: "Sewing" },
  { value: "quality_check", label: "Quality Check" },
  { value: "ready_for_pickup", label: "Ready for Pickup" },
  { value: "completed", label: "Completed" },
];

export default async function OrderDetailsPage({
  params,
  searchParams,
}: Props) {
  const { id } = await params;
  const { updated, error } = await searchParams;

  const supabase = await createClient();

  // Require authenticated employee
  const { data: userData } = await supabase.auth.getUser();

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

  // Load order information
  const { data: order, error: orderError } =
    await supabase
      .from("orders")
      .select(`
        id,
        order_number,
        status,
        order_date,
        due_date,
        total_amount,
        customer_id
      `)
      .eq("id", id)
      .maybeSingle();

  if (orderError) {
    throw new Error("Unable to load order.");
  }

  if (!order) {
    notFound();
  }

  // Load related records
  const [
    customerResult,
    itemsResult,
    historyResult,
  ] = await Promise.all([
    supabase
      .from("customers")
      .select("full_name, phone, address")
      .eq("id", order.customer_id)
      .single(),

    supabase
      .from("order_items")
      .select("id, product_name, size, quantity, unit_price")
      .eq("order_id", order.id),

    supabase
      .from("production_history")
      .select("id, status, remarks, updated_by, created_at")
      .eq("order_id", order.id)
      .order("created_at", { ascending: false }),
  ]);

  if (
    customerResult.error ||
    itemsResult.error ||
    historyResult.error
  ) {
    throw new Error("Unable to load order details.");
  }

  const customer = customerResult.data;
  const items = itemsResult.data ?? [];
  const history = historyResult.data ?? [];

  const currentIndex = stages.findIndex(
    (stage) => stage.value === order.status
  );

  const nextStage =
    currentIndex >= 0
      ? stages[currentIndex + 1]
      : undefined;

  const money = (value: number) =>
    `₱${value.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <main className="min-h-screen bg-slate-100 p-5">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/orders"
          className="text-blue-700 hover:underline"
        >
          ← Back to All Orders
        </Link>

        <div className="mt-5 mb-7">
          <h1 className="text-3xl font-bold text-slate-900">
            Order Details
          </h1>

          <p className="mt-1 text-slate-500">
            {order.order_number}
          </p>
        </div>

        {updated === "1" && (
          <div
            role="status"
            className="mb-5 rounded-lg bg-green-100 p-4 text-green-800"
          >
            Production status updated successfully!
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-100 p-4 text-red-800"
          >
            Unable to update production status.
            Check your VS Code terminal.
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">

          {/* CUSTOMER */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Customer Information
            </h2>

            <div className="mt-4 space-y-2 text-slate-700">
              <p>
                <strong>Name:</strong>{" "}
                {customer?.full_name ?? "Unknown"}
              </p>

              <p>
                <strong>Phone:</strong>{" "}
                {customer?.phone ?? "Not provided"}
              </p>

              <p>
                <strong>Address:</strong>{" "}
                {customer?.address ?? "Not provided"}
              </p>
            </div>
          </section>

          {/* ORDER */}
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Order Information
            </h2>

            <div className="mt-4 space-y-2 text-slate-700">
              <p>
                <strong>Order Date:</strong>{" "}
                {order.order_date}
              </p>

              <p>
                <strong>Due Date:</strong>{" "}
                {order.due_date ?? "Not set"}
              </p>

              <p>
                <strong>Total:</strong>{" "}
                {money(Number(order.total_amount))}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span className="font-semibold text-blue-700">
                  {stages[currentIndex]?.label ??
                    order.status}
                </span>
              </p>
            </div>
          </section>
        </div>

        {/* ITEMS */}
        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Ordered Products
          </h2>

          <div className="mt-4 space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap justify-between gap-3 border-b pb-3 text-slate-700"
              >
                <div>
                  <p className="font-semibold">
                    {item.product_name}
                  </p>
                  <p className="text-sm text-slate-500">
                    Size: {item.size ?? "Not specified"}
                  </p>
                </div>

                <div className="text-right">
                  <p>Quantity: {item.quantity}</p>
                  <p>
                    {money(Number(item.unit_price))} each
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PRODUCTION MANAGEMENT */}
        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Production Management
          </h2>

          <p className="mt-2 text-slate-600">
            Current Stage:{" "}
            <strong>
              {stages[currentIndex]?.label ?? order.status}
            </strong>
          </p>

          <div className="mt-6 space-y-3">
            {stages.map((stage, index) => {
              const isDone = index < currentIndex;
              const isCurrent = index === currentIndex;

              return (
                <div
                  key={stage.value}
                  className="flex items-center gap-3"
                >
                  <span
                    className={
                      "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold " +
                      (isDone
                        ? "bg-green-600 text-white"
                        : isCurrent
                          ? "bg-blue-700 text-white"
                          : "bg-slate-200 text-slate-500")
                    }
                  >
                    {isDone ? "✓" : index + 1}
                  </span>

                  <span
                    className={
                      isCurrent
                        ? "font-bold text-blue-700"
                        : isDone
                          ? "text-green-700"
                          : "text-slate-400"
                    }
                  >
                    {stage.label}
                    {isCurrent ? " (Current)" : ""}
                  </span>
                </div>
              );
            })}
          </div>

          {nextStage && (
            <form action={advanceStatus} className="mt-8">
              <input
                type="hidden"
                name="order_id"
                value={order.id}
              />

              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
              >
                Advance to {nextStage.label}
              </button>
            </form>
          )}

          {order.status === "completed" && (
            <p className="mt-6 font-semibold text-green-700">
              ✓ This order has been completed.
            </p>
          )}

          {order.status === "cancelled" && (
            <p className="mt-6 font-semibold text-red-700">
              This order was cancelled.
            </p>
          )}
        </section>

        {/* HISTORY */}
        <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Production History
          </h2>

          {history.length === 0 ? (
            <p className="mt-4 text-slate-500">
              No production history recorded.
            </p>
          ) : (
            <ol className="mt-5 space-y-5">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="border-l-4 border-blue-600 pl-4"
                >
                  <p className="font-semibold text-slate-900">
                    {stages.find(
                      (s) => s.value === entry.status
                    )?.label ?? entry.status}
                  </p>

                  <p className="text-sm text-slate-500">
                    {new Date(
                      entry.created_at
                    ).toLocaleString("en-PH", {
                      timeZone: "Asia/Manila",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>

                  {entry.remarks && (
                    <p className="mt-1 text-sm text-slate-600">
                      {entry.remarks}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-slate-400">
                    Employee ID:{" "}
                    {entry.updated_by
                      ? entry.updated_by.slice(0, 8)
                      : "Not recorded"}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

      </div>
    </main>
  );
}
