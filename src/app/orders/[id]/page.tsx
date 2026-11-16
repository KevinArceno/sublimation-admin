import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { advanceStatus } from "./actions";
import { AdminShell, PageHeading, StatusBadge, money } from "@/components/admin-shell";
import { CopyableValue } from "@/components/copy-button";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ updated?: string; error?: string }> };
const stages = [
  { value: "received", label: "Order received" }, { value: "designing", label: "Designing" },
  { value: "for_approval", label: "For approval" }, { value: "approved", label: "Approved" },
  { value: "printing", label: "Printing" }, { value: "cutting", label: "Cutting" },
  { value: "sewing", label: "Sewing" }, { value: "quality_check", label: "Quality check" },
  { value: "ready_for_pickup", label: "Ready for pickup" }, { value: "completed", label: "Completed" },
];
function Info({ label, value }: { label: string; value: React.ReactNode }) { return <div><div className="detail-label">{label}</div><div className="detail-value">{value || "Not provided"}</div></div>; }
export default async function OrderDetailsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { updated, error } = await searchParams;
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userData.user.id).maybeSingle();
  if (!profile || !["admin", "staff"].includes(profile.role)) redirect("/unauthorized");
  const { data: order, error: orderError } = await supabase.from("orders").select("id, order_number, tracking_code, status, order_date, due_date, total_amount, customer_id").eq("id", id).maybeSingle();
  if (orderError) throw new Error("Unable to load order.");
  if (!order) notFound();
  const [customerResult, itemsResult, historyResult] = await Promise.all([
    supabase.from("customers").select("full_name, phone, address").eq("id", order.customer_id).single(),
    supabase.from("order_items").select("id, product_name, size, quantity, unit_price").eq("order_id", order.id),
    supabase.from("production_history").select("id, status, remarks, updated_by, created_at").eq("order_id", order.id).order("created_at", { ascending: false }),
  ]);
  if (customerResult.error || itemsResult.error || historyResult.error) throw new Error("Unable to load order details.");
  const customer = customerResult.data;
  const items = itemsResult.data ?? [];
  const history = historyResult.data ?? [];
  const currentIndex = stages.findIndex(stage => stage.value === order.status);
  const nextStage = currentIndex >= 0 ? stages[currentIndex + 1] : undefined;
  return <AdminShell active="orders" role={profile.role}>
    <div style={{marginBottom:21}}><Link href="/orders" className="small-link">← All orders</Link></div>
    <PageHeading eyebrow="Workspace / Order details" title={order.order_number} description="Customer details, tracking credentials, and production activity."><StatusBadge status={order.status}/></PageHeading>
    {updated === "1" && <div role="status" className="notice">Production status updated successfully.</div>}
    {error && <div role="alert" className="notice notice--error">Unable to update production status. Check the local terminal.</div>}
    <div className="details-layout">
      <section className="panel panel-pad details-span"><div className="panel-title">Customer tracking credentials</div><div className="panel-subtitle">Copy either value to share securely with this customer. Both are required in the tracker.</div><div className="credential-grid"><CopyableValue value={order.order_number} label="Order number" /><CopyableValue value={order.tracking_code || ""} label="Private tracking code" secret /></div><p className="muted-note">Only share the private code with the correct customer. Do not post it publicly.</p></section>
      <section className="panel panel-pad"><div className="panel-title">Customer information</div><div className="detail-grid"><Info label="Full name" value={customer?.full_name}/><Info label="Contact number" value={customer?.phone}/><div style={{gridColumn:"1 / -1"}}><Info label="Address" value={customer?.address}/></div></div></section>
      <section className="panel panel-pad"><div className="panel-title">Order information</div><div className="detail-grid"><Info label="Order date" value={order.order_date}/><Info label="Due date" value={order.due_date || "Not set"}/><Info label="Total amount" value={money(order.total_amount)}/><Info label="Status" value={stages[currentIndex]?.label || order.status}/></div></section>
      <section className="panel panel-pad details-span"><div className="panel-head"><div><div className="panel-title">Production progress</div><div className="panel-subtitle">Move orders through their stages as work is completed.</div></div><StatusBadge status={order.status}/></div>
        {currentIndex >= 0 && <><div className="progress-line"><span style={{width:`${Math.round(((currentIndex+1)/stages.length)*100)}%`}} /></div><div className="progress-caption">Stage {currentIndex+1} of {stages.length}</div></>}
        <div className="production-stepper">{stages.map((stage,index)=><div className={`stage ${index<currentIndex ? "is-done" : ""} ${index===currentIndex ? "is-current" : ""}`} key={stage.value}><span className="stage-count">{index<currentIndex?"✓":index+1}</span><span className="stage-label">{stage.label}</span></div>)}</div>
        {nextStage && order.status !== "cancelled" && <form action={advanceStatus}><input name="order_id" type="hidden" value={order.id}/><button type="submit" className="btn-primary">Advance to {nextStage.label} →</button></form>}
        {order.status === "completed" && <div className="notice">This order is complete.</div>}{order.status === "cancelled" && <div className="notice notice--error">This order was cancelled.</div>}
      </section>
      <section className="panel panel-pad"><div className="panel-title">Ordered products</div><div className="panel-subtitle">Items included in this order</div><div style={{marginTop:15}}>{items.length ? items.map(item=><div className="item-row" key={item.id}><div><strong>{item.product_name}</strong><small>Size: {item.size || "Not specified"} · Qty {item.quantity}</small></div><div className="item-price"><strong>{money(item.unit_price)}</strong><small>per piece</small></div></div>) : <p className="muted-note">No items found.</p>}</div></section>
      <section className="panel panel-pad"><div className="panel-title">Production history</div><div className="panel-subtitle">Latest recorded updates</div><div style={{marginTop:25}} className="history-list">{history.length?history.map(entry=><div className="history-entry" key={entry.id}><strong>{stages.find(s=>s.value===entry.status)?.label??entry.status}</strong><time dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleString("en-PH",{timeZone:"Asia/Manila",dateStyle:"medium",timeStyle:"short"})}</time>{entry.remarks&&<p>{entry.remarks}</p>}<small>Employee ID: {entry.updated_by?.slice(0,8)??"Not recorded"}</small></div>):<p className="muted-note">No production history recorded yet.</p>}</div></section>
    </div>
  </AdminShell>;
}
