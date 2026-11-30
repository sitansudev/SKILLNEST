import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import { ResetForm } from "@/components/AuthForms";
import { findValidResetToken } from "@/services/passwordReset";

export const metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({ searchParams }) {
  const token = typeof searchParams.token === "string" ? searchParams.token : "";
  const valid = Boolean(await findValidResetToken(token));
  return (
    <AuthShell title="Choose a new password">
      {valid ? (
        <ResetForm token={token} />
      ) : (
        <div role="alert" className="text-sm">
          <p>This reset link is invalid or has expired.</p>
          <Link href="/forgot-password" className="btn-primary mt-4">Request a new link</Link>
        </div>
      )}
    </AuthShell>
  );
}
