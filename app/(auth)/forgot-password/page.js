import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import { ForgotForm } from "@/components/AuthForms";

export const metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Reset your password" intro="Enter your account email and we will send a link that works for one hour." footer={<Link href="/login" className="text-brand underline">Back to log in</Link>}>
      <ForgotForm />
    </AuthShell>
  );
}
