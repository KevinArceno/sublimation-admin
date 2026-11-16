import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminShell, PageHeading, StatusBadge } from "@/components/admin-shell";
import { customerLabel, customerLookup } from "@/lib/order-customers";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) redirect("/login");
  const { data: profile, error: profileError } = await supabase.from("profiles").select("full_name, role").eq("id", userData.user.id).single();
  if (profileError || !profile || !["admin", "staff"].includes(profile.role)) redirect("/unauthorized");
  const [total, pending, completed] = await Promise.all([
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }).not("status", "in", '("completed","cancelled")'),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "completed"),
  ]);
  const { data: recentOrders, error: recentError } = await supabase.from("orders")
    .select("id, order_number, customer_id, status, due_date")
    .order("created_at", { ascending: false }).limit(6);
  const customerIds = [...new Set((recentOrders ?? []).map(order => order.customer_id).filter((id): id is string => Boolean(id)))];
  const { data: recentCustomers, error: recentCustomersError } = customerIds.length
    ? await supabase.from("customers").select("id, full_name, phone").in("id", customerIds)
    : { data: [], error: null };
  const customersById = customerLookup(recentCustomers ?? []);
  if (recentError) console.error("RECENT ORDERS ERROR:", recentError.message);
  if (recentCustomersError) console.error("RECENT CUSTOMERS ERROR:", recentCustomersError.message);
  const metrics = [
    { label: "Total orders", value: total.count ?? 0, detail: "All recorded orders", highlight: true },
    { label: "In production", value: pending.count ?? 0, detail: "Active orders to manage", highlight: false },
    { label: "Completed", value: completed.count ?? 0, detail: "Successfully finished", highlight: false },
  ];
  return <AdminShell active="dashboard" role={profile.role}>
    <PageHeading eyebrow="Workspace / Overview" title="Operations Overview" description="Monitor production orders, track progress, and manage daily operations from one workspace.">
      <Link href="/orders/new" className="btn-primary"><span aria-hidden="true">＋</span> New order</Link>
    </PageHeading>
    <div className="metric-grid">{metrics.map(metric => <article className={`metric-card ${metric.highlight ? "metric-card--highlight" : ""}`} key={metric.label}><span className="metric-label">{metric.label}</span><strong className="metric-value">{metric.value.toLocaleString("en-PH")}</strong><span className="metric-footer">{metric.detail}</span></article>)}</div>
    <section className="panel recent-orders-panel" aria-labelledby="recent-orders-heading">
      <div className="orders-toolbar"><div><h2 id="recent-orders-heading">Recent customer orders</h2><p className="panel-subtitle">Identify customers immediately and open their order details.</p></div><Link href="/orders" className="small-link">View all orders →</Link></div>
      {(recentError || recentCustomersError) && <div className="notice notice--error" role="alert">Some order or customer information could not be loaded. Check the local server logs.</div>}
      {!recentError && !recentOrders?.length && <div className="empty-state"><strong>No orders yet</strong><p>New customer orders will appear here.</p><Link href="/orders/new" className="btn-primary">Create an order</Link></div>}
      {!!recentOrders?.length && <div className="table-scroll"><table className="orders-table recent-orders-table"><thead><tr><th>Customer</th><th>Order number</th><th>Production status</th><th>Due date</th><th>Action</th></tr></thead><tbody>
        {recentOrders.map(order => { const customer = customersById.get(order.customer_id); return <tr key={order.id}>
          <td><span className="customer-name">{customerLabel(customer?.full_name, order.order_number)}</span><span className="customer-phone">{customer?.phone || "No contact number"}</span></td>
          <td><Link className="table-order-link" href={`/orders/${order.id}`}>{order.order_number}</Link></td>
          <td><StatusBadge status={order.status}/></td>
          <td>{order.due_date || "Not set"}</td>
          <td><Link href={`/orders/${order.id}`} className="small-link">View order →</Link></td>
        </tr>; })}
      </tbody></table></div>}
    </section>
    <div className="dashboard-lower">
      <section className="panel panel-pad"><div className="panel-title">Quick actions</div><p className="panel-subtitle">Keep every order moving from intake to pickup.</p><div className="action-list">
        <Link href="/orders/new" className="action-row"><span className="action-square">＋</span><span><strong>Create an order</strong><small>Record a new customer and production request</small></span><span className="action-arrow">↗</span></Link>
        <Link href="/orders" className="action-row"><span className="action-square">▤</span><span><strong>Manage orders</strong><small>Review statuses, codes, and customer details</small></span><span className="action-arrow">↗</span></Link>
      </div></section>
      <aside className="info-banner"><div className="info-kicker">Production flow</div><h3>Every detail, one place.</h3><p>Create orders, follow their progress, and instantly copy the order number and private tracking code when you need to send an update to a customer.</p><Link href="/orders" className="small-link">Open order workspace →</Link></aside>
    </div>
  </AdminShell>;
}
