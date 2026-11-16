"use client";

import { useState } from "react";

/** Keeps credentials out of URLs, logs, and third-party sharing APIs. */
export function CopyButton({ value, label = "Copy", compact = false }: { value: string; label?: string; compact?: boolean }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const field = document.createElement("textarea");
        field.value = value;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Copy unsupported");
      }
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2200);
  }

  return (
    <button type="button" onClick={copy} className={`copy-button ${compact ? "copy-button--compact" : ""}`} title={`Copy ${label.toLowerCase()}`} aria-label={`Copy ${label.toLowerCase()}: ${value}`}>
      {state === "copied" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>
      )}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Try again" : label}</span>
    </button>
  );
}

export function CopyableValue({ value, label, secret = false }: { value: string; label: string; secret?: boolean }) {
  return (
    <div className="credential-block">
      <span className="field-caption">{label}</span>
      <div className="credential-line">
        <code className={`credential-code ${secret ? "credential-code--secret" : ""}`}>{value || "Not available"}</code>
        {value && <CopyButton value={value} label="Copy" compact />}
      </div>
    </div>
  );
}
