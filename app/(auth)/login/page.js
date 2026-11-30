import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/session";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }) {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell title="Log in" footer={<>New to SkillNest? <Link href="/signup" className="text-brand underline">Create an account</Link>.</>}>
      <LoginForm callbackUrl={searchParams.callbackUrl} registered={searchParams.registered} reset={searchParams.reset} />
    </AuthShell>
  );
}
