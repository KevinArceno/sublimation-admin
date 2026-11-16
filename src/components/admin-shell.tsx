import Link from "next/link";
import Image from "next/image";
import { logout } from "@/app/login/actions";

export function AdminShell({ children, active = "dashboard", role }: { children: React.ReactNode; active?: "dashboard" | "orders" | "new"; role?: string }) {
  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link href="/dashboard" className="brand" aria-label="CIAGARS dashboard">
          <span className="brand-image"><Image src="/brand/ciagars-logo.png" alt="CIAGARS" width={150} height={38} priority /></span>
          <span className="brand-meta">STUDIO OPERATIONS <span>ORDER MANAGEMENT</span></span>
        </Link>
        <div className="nav-label">WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          <Link className={`nav-item ${active === "dashboard" ? "is-active" : ""}`} href="/dashboard"><span className="nav-symbol">▦</span> Overview</Link>
          <Link className={`nav-item ${active === "orders" ? "is-active" : ""}`} href="/orders"><span className="nav-symbol">▤</span> All orders</Link>
          <Link className={`nav-item ${active === "new" ? "is-active" : ""}`} href="/orders/new"><span className="nav-symbol">＋</span> Create order</Link>
        </nav>
        <div className="sidebar-footer">
          <span className="sidebar-footer-dot" /> Production workspace
          <small>CIAGARS · Admin console</small>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-identity"><span className="topbar-dot" /> CIAGARS <span className="topbar-separator">/</span> Admin workspace</div>
          <div className="topbar-actions"><span className="staff-pill">{role || "Staff"}</span><form action={logout}><button className="signout-button" type="submit">Sign out <span aria-hidden="true">↗</span></button></form></div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="page-footer"><span>© CIAGARS Studio</span><span>Designed for a smoother production workflow</span></footer>
      </div>
    </div>
  );
}

export function PageHeading({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{children && <div className="heading-actions">{children}</div>}</div>;
}

export function StatusBadge({ status }: { status: string }) {
  const tone = status === "completed" ? "success" : status === "cancelled" ? "danger" : ["received", "designing", "for_approval"].includes(status) ? "muted" : "active";
  return <span className={`status-badge status-badge--${tone}`}><span className="status-dot" />{status.replaceAll("_", " ")}</span>;
}

export function money(amount: number | string | null) { return `₱${Number(amount ?? 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
