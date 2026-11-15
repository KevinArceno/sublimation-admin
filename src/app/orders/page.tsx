
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Props = {
  searchParams: Promise<{ created?: string }>;
};

export default async function OrdersPage({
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

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      tracking_code,
      status,
      order_date,
      due_date,
      total_amount,
      customers (
        full_name,
        phone
      )
    `)
    .order("created_at", { ascending: false })
    .limit(100);

  const { created } = await searchParams;

  if (error) {
    console.error("ORDERS ERROR:", error.message);
  }

  return (
    <main className="min-h-screen bg-slate-100 p-5">
      <div className="mx-auto max-w-6xl">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="text-blue-700 hover:underline"
            >
              ← Dashboard
            </Link>

            <h1 className="mt-3 text-3xl font-bold text-slate-900">
              All Orders
            </h1>
            <p className="text-slate-500">
              Manage and monitor sublimation orders
            </p>
          </div>

          <Link
            href="/orders/new"
            className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          >
            + New Order
          </Link>
        </div>

        {created === "1" && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-800"
          >
            Order successfully created!
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-4 text-red-700"
          >
            Unable to load orders. Check your terminal.
          </div>
        )}

        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-4">Order Number</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Status</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Total</th>
                <th className="p-4">Tracking Code</th>
              </tr>
            </thead>

            <tbody>
              {orders?.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-slate-200"
                >
                  
                  <td className="p-4 font-semibold">
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-blue-700 hover:underline"
                    >
                      {order.order_number}
                    </Link>
                  </td>

                  <td className="p-4 text-slate-700">
                    {order.customers?.[0]?.full_name ?? "Unknown"}
                  </td>

                  <td className="p-4">
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
                      {order.status.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td className="p-4 text-slate-700">
                    {order.due_date ?? "Not set"}
                  </td>

                  <td className="p-4 font-semibold text-slate-900">
                    ₱{Number(order.total_amount).toLocaleString(
                      "en-PH",
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }
                    )}
                  </td>

                  <td className="p-4">
                    <code className="break-all text-xs text-slate-700">
                      {order.tracking_code}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!error && orders?.length === 0 && (
            <div className="p-10 text-center text-slate-500">
              No orders yet. Create your first sublimation order.
            </div>
          )}
        </div>

        <p className="mt-4 text-sm text-slate-500">
          Showing the latest 100 orders.
          Tracking codes are private and should only
          be given to the corresponding customer.
        </p>
      </div>
    </main>
  );
}
