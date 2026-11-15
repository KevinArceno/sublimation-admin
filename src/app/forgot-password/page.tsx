
"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();

    const { error } =
      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo:
          "http://localhost:3000/reset-password",
      });

    setMessage(
      error
        ? error.message
        : "If an account exists, a recovery email will be sent."
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <form
        onSubmit={handleReset}
        className="bg-white p-8 rounded-xl shadow w-full max-w-md"
      >
        <h1 className="text-2xl font-bold text-slate-900">
          Reset Password
        </h1>

        <p className="text-slate-600 mt-2 mb-6">
          Enter your administrator email address.
        </p>

        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="border border-slate-300 p-3 w-full rounded-lg text-slate-900"
        />

        <button
          type="submit"
          className="bg-blue-700 text-white w-full p-3 mt-4 rounded-lg"
        >
          Send Recovery Email
        </button>

        {message && (
          <p className="mt-4 text-sm text-slate-700" role="status">
            {message}
          </p>
        )}
      </form>
    </main>
  );
}
