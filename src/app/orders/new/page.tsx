import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminShell, PageHeading } from "@/components/admin-shell";
import { createOrder } from "./actions";

type Props = { searchParams: Promise<{ error?: string }> };
function Field({ label, name, required, children }: { label: string; name: string; required?: boolean; children: React.ReactNode }) {
  return <div className="form-field"><label className="form-label" htmlFor={name}>{label}{required ? " *" : ""}</label>{children}</div>;
}
export default async function NewOrderPage({ searchParams }: Props) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userData.user.id).maybeSingle();
  if (!profile || !["admin", "staff"].includes(profile.role)) redirect("/unauthorized");
  const { error } = await searchParams;
  return <AdminShell active="new" role={profile.role}><div className="form-container">
    <div style={{marginBottom:19}}><Link href="/orders" className="small-link">← Back to orders</Link></div>
    <PageHeading eyebrow="Workspace / New order" title="Create an order" description="Capture the essentials once, then keep production moving."/>
    {error && <div role="alert" className="notice notice--error">{error === "invalid" ? "Please check the order details and try again." : "Unable to save order. Check your local terminal."}</div>}
    <form action={createOrder}>
      <section className="panel form-section"><div className="form-section-header"><span className="section-number">01</span><div><h2>Customer information</h2><p>Who are we creating this order for?</p></div></div>
        <Field name="customer_name" label="Customer full name" required><input className="form-input" name="customer_name" id="customer_name" required maxLength={150} placeholder="Juan Dela Cruz" /></Field>
        <div className="form-cols" style={{gridTemplateColumns:"repeat(2,minmax(0,1fr))"}}><Field name="customer_phone" label="Contact number"><input className="form-input" name="customer_phone" id="customer_phone" type="tel" maxLength={30} placeholder="09XXXXXXXXX" /></Field><Field name="customer_address" label="Customer address"><input className="form-input" name="customer_address" id="customer_address" maxLength={500} placeholder="Barangay, municipality" /></Field></div>
      </section>
      <section className="panel form-section"><div className="form-section-header"><span className="section-number">02</span><div><h2>Order information</h2><p>Products, specifications, and expected completion.</p></div></div>
        <Field name="product_name" label="Product" required><select className="form-input" id="product_name" name="product_name" required defaultValue=""><option value="" disabled>Select product</option>{["Basketball Jersey","Volleyball Jersey","Full Sublimation T-Shirt","Polo Shirt","Uniform","Other"].map(p=><option key={p} value={p}>{p}</option>)}</select></Field>
        <Field name="description" label="Design / order description"><textarea className="form-input" name="description" id="description" rows={3} maxLength={1000} placeholder="Team name, design colors, special instructions..." /></Field>
        <div className="form-cols"><Field name="size" label="Size"><select className="form-input" id="size" name="size"><option value="Mixed">Mixed sizes</option>{["XS","S","M","L","XL","2XL","3XL"].map(s=><option key={s}>{s}</option>)}</select></Field>
        <Field name="quantity" label="Quantity" required><input className="form-input" id="quantity" name="quantity" type="number" required min="1" max="100000" step="1" defaultValue="1" /></Field>
        <Field name="unit_price" label="Price per piece (₱)" required><input className="form-input" id="unit_price" name="unit_price" type="number" required min="0" max="9999999" step="0.01" placeholder="350.00" /></Field></div>
        <Field name="due_date" label="Expected completion date" required><input className="form-input" id="due_date" name="due_date" type="date" required /></Field>
      </section>
      <section className="info-banner"><div className="info-kicker">Ready to create</div><h3>Tracking credentials are generated automatically.</h3><p>After saving, you can find the new order number and private tracking code in All Orders, each with its own Copy button.</p></section>
      <div className="form-footer"><Link className="btn-secondary" href="/orders">Cancel</Link><button type="submit" className="btn-primary">Save new order →</button></div>
    </form></div></AdminShell>;
}
