
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../login/actions";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError || !userData.user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", userData.user.id)
      .single();

  if (
    profileError ||
    !profile ||
    !["admin", "staff"].includes(profile.role)
  ) {
    redirect("/unauthorized");
  }

  const { count: totalOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true });

  const { count: completedOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("status", "completed");

  const { count: pendingOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .not("status", "in", '("completed","cancelled")');

  const cards = [
    { title: "Total Orders", value: totalOrders ?? 0 },
    { title: "Ongoing Orders", value: pendingOrders ?? 0 },
    { title: "Completed Orders", value: completedOrders ?? 0 },
  ];

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-white border-b p-5 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Sublimation Management
          </h1>
          <p className="text-sm text-slate-500">
            Admin Dashboard
          </p>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            Logout
          </button>
        </form>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-2xl font-bold text-slate-900">
          Welcome, {profile.full_name}!
        </h2>

        <p className="text-slate-500 mt-1">
          Role: {profile.role.toUpperCase()}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
          {cards.map((card) => (
            <div
              key={card.title}
              className="bg-white rounded-xl p-6 shadow-sm border"
            >
              <p className="text-slate-500">
                {card.title}
              </p>

              <p className="text-4xl font-bold text-slate-900 mt-3">
                {card.value}
              </p>
            </div>
          ))}
        </div>

        
        <section className="bg-white rounded-xl p-6 mt-8 border shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">
            Production Management
          </h3>

          <p className="text-slate-500 mt-2">
            Create and manage sublimation orders.
          </p>

          <div className="flex flex-wrap gap-3 mt-5">
            <a
              href="/orders/new"
              className="bg-blue-700 text-white px-5 py-3 rounded-lg font-medium"
            >
              + Create New Order
            </a>

            <a
              href="/orders"
              className="bg-slate-900 text-white px-5 py-3 rounded-lg font-medium"
            >
              View All Orders
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
