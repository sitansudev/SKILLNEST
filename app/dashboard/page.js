import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import ResourceRow from "@/components/ResourceRow";
import { requireUser } from "@/lib/session";
import { getStudentDashboard } from "@/services/dashboard";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const { recent, saved, subjects } = await getStudentDashboard(user.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Welcome back, {user.name.split(" ")[0]}</h1>
      <p className="mt-3 text-muted">Need help with a concept or study plan? <Link href="/mentor" className="text-brand underline">Ask Nest Mentor</Link>.</p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-12">
          <section aria-labelledby="recent">
            <h2 id="recent" className="mb-4 text-xl font-semibold">Recently viewed</h2>
            {recent.length ? <ul>{recent.map((r) => <ResourceRow key={r.id} resource={r} />)}</ul> : (
              <EmptyState title="Nothing viewed yet" body="Resources you open will appear here so you can return to them." href="/resources" action="Browse resources" />
            )}
          </section>
          <section aria-labelledby="saved">
            <h2 id="saved" className="mb-4 text-xl font-semibold">Saved resources</h2>
            {saved.length ? <ul>{saved.map((r) => <ResourceRow key={r.id} resource={r} />)}</ul> : (
              <EmptyState title="No saved resources" body="Use Save on any resource page to keep it here." href="/resources" action="Find something to save" />
            )}
          </section>
        </div>

        <aside aria-labelledby="subjects">
          <h2 id="subjects" className="mb-4 text-xl font-semibold">Subjects you are exploring</h2>
          {subjects.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {subjects.map((s) => (
                <li key={s.slug}>
                  <Link href={`/resources?branch=${s.branch.slug}&subject=${s.slug}`} className="block py-3 hover:bg-white">
                    <span className="block font-medium">{s.name}</span>
                    <span className="text-sm text-muted">{s.branch.name}, {s.resources} {s.resources === 1 ? "resource" : "resources"} viewed</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">Subjects will show up as you read.</p>}
        </aside>
      </div>
    </div>
  );
}
