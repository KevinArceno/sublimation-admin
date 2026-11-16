import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminShell, PageHeading, StatusBadge, money } from "@/components/admin-shell";
import { CopyButton } from "@/components/copy-button";
import { customerLabel, customerLookup } from "@/lib/order-customers";

type Props = { searchParams: Promise<{ created?: string }> };
export default async function OrdersPage({ searchParams }: Props) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userData.user.id).maybeSingle();
  if (!profile || !["admin", "staff"].includes(profile.role)) redirect("/unauthorized");
  const { data: orders, error } = await supabase.from("orders").select("id, customer_id, order_number, tracking_code, status, order_date, due_date, total_amount").order("created_at", { ascending: false }).limit(100);
  const customerIds = [...new Set((orders ?? []).map(order => order.customer_id).filter((id): id is string => Boolean(id)))];
  const { data: customers, error: customersError } = customerIds.length
    ? await supabase.from("customers").select("id, full_name, phone").in("id", customerIds)
    : { data: [], error: null };
  if (customersError) console.error("CUSTOMERS LOOKUP ERROR:", customersError.message);
  const customersById = customerLookup(customers ?? []);
  const { created } = await searchParams;
  if (error) console.error("ORDERS ERROR:", error.message);
  return <AdminShell active="orders" role={profile.role}>
    <PageHeading eyebrow="Workspace / Orders" title="All orders" description="A clear view of every order, from the first request to the final handoff."><Link href="/orders/new" className="btn-primary">＋ Create order</Link></PageHeading>
    {created === "1" && <div role="status" className="notice">Order created successfully. Copy the order number and tracking code below to share with the customer.</div>}
    {error && <div role="alert" className="notice notice--error">Could not load orders. Check your local development terminal for details.</div>}
    {customersError && <div role="alert" className="notice notice--error">Customer names could not be loaded. Check Supabase customer access and your local terminal.</div>}
    <section className="panel orders-panel"><div className="orders-toolbar"><h2>Order directory</h2><span>Latest 100 orders</span></div>
      <div className="table-scroll"><table className="orders-table"><thead><tr><th>Order number</th><th>Customer</th><th>Status</th><th>Due date</th><th>Amount</th><th>Private tracking code</th><th>Details</th></tr></thead>
      <tbody>{orders?.map(order => { const customer = customersById.get(order.customer_id); return <tr key={order.id}>
        <td><div className="code-stack"><Link className="table-order-link" href={`/orders/${order.id}`}>{order.order_number}</Link><CopyButton value={order.order_number} label="Copy number" compact /></div></td>
        <td><span className="customer-name">{customerLabel(customer?.full_name, order.order_number)}</span><span className="customer-phone">{customer?.phone || "No contact number"}</span></td>
        <td><StatusBadge status={order.status}/></td><td>{order.due_date || "Not set"}</td><td><strong style={{color:"#253c2d"}}>{money(order.total_amount)}</strong></td>
        <td><div className="code-stack"><code className="order-code-value">{order.tracking_code || "—"}</code>{order.tracking_code && <CopyButton value={order.tracking_code} label="Copy code" compact />}</div></td>
        <td><Link href={`/orders/${order.id}`} className="small-link">View →</Link></td>
      </tr>; })}</tbody></table></div>
      {!error && !orders?.length && <div className="empty-state"><strong>No orders yet</strong><p>Start by adding your first sublimation order.</p><Link href="/orders/new" className="btn-primary">＋ Create first order</Link></div>}
    </section><p className="muted-note">Tracking codes grant customers access to their order updates. Share each code privately with its intended customer only.</p>
  </AdminShell>;
}
