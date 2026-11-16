import Image from "next/image";
import { login } from "./actions";

type Props = { searchParams: Promise<{ error?: string }> };
const errorMessages: Record<string, string> = {
  missing: "Please enter your email and password.", invalid: "Invalid email or password.",
  unauthorized: "Your account is not authorized as staff.", profile: "Unable to verify your account permissions. Please contact the administrator.",
};
export default async function LoginPage({ searchParams }: Props) {
  const { error } = await searchParams;
  return <main className="login-page">
    <section className="login-visual"><div className="login-brand"><Image src="/brand/ciagars-logo.png" alt="CIAGARS" width={190} height={50} priority /></div><div style={{position:"relative",zIndex:1}}><div className="eyebrow" style={{color:"#9fd0a8"}}>CIAGARS STUDIO · OPERATIONS</div><h2>Every order.<br/>Every detail.<br/>In sync.</h2><p>Your production workspace, built to keep the team moving and your customers informed.</p></div><small>ORDER & PRODUCTION MANAGEMENT</small></section>
    <section className="login-right"><div className="login-card"><div className="eyebrow">Secure employee access</div><h1>Welcome back.</h1><p className="login-intro">Sign in to manage customer orders and track production progress.</p>
    {error && <div role="alert" className="notice notice--error">{errorMessages[error] ?? "Login failed."}</div>}
    <form action={login}>
      <div className="form-field"><label className="form-label" htmlFor="email">Email address</label><input className="form-input" id="email" name="email" type="email" required autoComplete="username" placeholder="you@ciagars.com" /></div>
      <div className="form-field"><label className="form-label" htmlFor="password">Password</label><input className="form-input" id="password" name="password" type="password" required autoComplete="current-password" placeholder="Enter your password" /></div>
      <button className="btn-primary" type="submit">Sign in to workspace →</button>
    </form><p className="login-endnote">Protected workspace · Authorized staff only</p></div></section>
  </main>;
}
