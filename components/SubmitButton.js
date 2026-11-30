"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton({ children, pendingText = "Working…", className = "btn-primary" }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={className}>
      {pending ? pendingText : children}
    </button>
  );
}
