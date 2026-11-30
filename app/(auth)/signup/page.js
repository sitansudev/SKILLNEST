import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { SignupForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Sign up" };

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell title="Create your account" intro="Save resources and pick up where you left off." footer={<>Already registered? <Link href="/login" className="text-brand underline">Log in</Link>.</>}>
      <SignupForm />
    </AuthShell>
  );
}
