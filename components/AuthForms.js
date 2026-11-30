"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { forgotPasswordAction, resetPasswordAction, signupAction } from "@/actions/auth";
import Field from "@/components/Field";
import SubmitButton from "@/components/SubmitButton";
import useFormToast from "@/hooks/useFormToast";
import useToast from "@/hooks/useToast";
import { safeCallbackUrl } from "@/lib/utils";

const initial = { ok: false, errors: {}, message: "" };

export function LoginForm({ callbackUrl, registered, reset }) {
  const router = useRouter();
  const toast = useToast();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (registered) toast("Account created. Log in to continue.");
    if (reset) toast("Password updated. Log in with your new password.");
  }, [registered, reset, toast]);

  async function onSubmit(e) {
    e.preventDefault();
    setPending(true);
    setError("");
    const data = new FormData(e.currentTarget);
    const res = await signIn("credentials", { email: data.get("email"), password: data.get("password"), redirect: false });
    setPending(false);
    if (res?.error) {
      setError("Email or password is incorrect.");
      return;
    }
    router.push(safeCallbackUrl(callbackUrl));
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error && <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</p>}
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <button type="submit" disabled={pending} className="btn-primary w-full">{pending ? "Logging in…" : "Log in"}</button>
      <p className="text-sm"><Link href="/forgot-password" className="text-brand underline">Forgot your password?</Link></p>
    </form>
  );
}

export function SignupForm() {
  const [state, action] = useFormState(signupAction, initial);
  useFormToast(state);
  const e = state.errors;
  return (
    <form action={action} className="space-y-4" noValidate>
      <Field label="Full name" name="name" autoComplete="name" error={e.name} required />
      <Field label="Email" name="email" type="email" autoComplete="email" error={e.email} required />
      <Field label="Password" name="password" type="password" autoComplete="new-password" error={e.password} hint="At least 8 characters, with a letter and a number." required />
      <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" error={e.confirmPassword} required />
      <SubmitButton className="btn-primary w-full" pendingText="Creating account…">Create account</SubmitButton>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useFormState(forgotPasswordAction, initial);
  useFormToast(state);
  return (
    <form action={action} className="space-y-4" noValidate>
      {state.ok && <p role="status" className="rounded border border-line bg-brand-tint p-3 text-sm">{state.message}</p>}
      <Field label="Email" name="email" type="email" autoComplete="email" error={state.errors.email} required />
      <SubmitButton className="btn-primary w-full" pendingText="Sending…">Send reset link</SubmitButton>
    </form>
  );
}

export function ResetForm({ token }) {
  const [state, action] = useFormState(resetPasswordAction, initial);
  useFormToast(state);
  const e = state.errors;
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" error={e.password} hint="At least 8 characters, with a letter and a number." required />
      <Field label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" error={e.confirmPassword} required />
      <SubmitButton className="btn-primary w-full" pendingText="Saving…">Set new password</SubmitButton>
    </form>
  );
}
