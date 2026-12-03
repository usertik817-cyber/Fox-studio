"use client";
import { useState } from "react";
export default function CopyId({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setCopied(false); }
  }
  return <button className="copy-button" onClick={copy} type="button" aria-label="کپی شناسه کاربری">{copied ? "کپی شد ✓" : "کپی شناسه"}</button>;
}
