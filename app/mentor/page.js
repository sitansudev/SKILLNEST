import MentorChat from "@/components/MentorChat";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Nest Mentor" };

export default async function MentorPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm font-medium text-brand">AI study support</p>
      <h1 className="mt-2 text-3xl font-semibold">Study with Nest Mentor</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Ask for an explanation, a revision plan, or a hint for the next step. Nest Mentor helps you work through science topics without replacing your own thinking.
      </p>
      <MentorChat studentName={user.name} />
    </div>
  );
}
