
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    auth: {
      flowType: "implicit",
      detectSessionInUrl: true,
      persistSession: false,
    },
  }
);

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event) => {
        if (
          event === "PASSWORD_RECOVERY" ||
          event === "SIGNED_IN"
        ) {
          setReady(true);
        }
      }
    );

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    await supabase.auth.signOut();
    setPassword("");
    setReady(false);
    setMessage("Password updated successfully. You can now sign in.");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow w-full max-w-md">
        <h1 className="text-2xl font-bold text-slate-900">
          Set New Password
        </h1>

        {ready ? (
          <form onSubmit={handleUpdate} className="mt-5">
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password (8+ characters)"
              className="border border-slate-300 p-3 w-full rounded-lg text-slate-900"
            />

            <button
              type="submit"
              className="bg-blue-700 text-white w-full p-3 mt-4 rounded-lg"
            >
              Update Password
            </button>
          </form>
        ) : (
          <p className="mt-4 text-slate-600">
            Open the valid recovery link sent to your email.
          </p>
        )}

        {message && (
          <p className="mt-4 text-sm text-slate-700" role="status">
            {message}
          </p>
        )}

        <Link
          href="/login"
          className="block mt-5 text-blue-700"
        >
          Return to Login
        </Link>
      </div>
    </main>
  );
}
