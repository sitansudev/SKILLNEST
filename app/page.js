import Link from "next/link";
import prisma from "@/lib/prisma";
import { TYPE_LABELS } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TYPE_NOTES = {
  NOTE: "Written notes you read on the page.",
  VIDEO: "Lectures and walkthroughs.",
  LINK: "Vetted external references.",
  PDF: "Papers, handouts and problem sets.",
  DOWNLOAD: "Datasets, templates and lab sheets.",
};

async function getBranches() {
  try {
    return await prisma.scienceBranch.findMany({
      orderBy: { name: "asc" },
      include: { subjects: { select: { name: true }, orderBy: { name: "asc" } } },
    });
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const branches = await getBranches();
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">Reliable study material for every science branch.</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            SkillNest collects notes, video lessons, PDFs and references for Computer Science, Physics, Chemistry, Mathematics, Biology and Engineering, organised by subject and topic.
          </p>
          <form action="/resources" method="get" className="mt-8 flex max-w-xl gap-2" role="search">
            <label htmlFor="home-q" className="sr-only">Search resources</label>
            <input id="home-q" name="q" type="search" placeholder="Search, for example “linear algebra” or “thermodynamics”" className="input" />
            <button type="submit" className="btn-primary">Search</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12" aria-labelledby="branches">
        <h2 id="branches" className="text-2xl font-semibold">Science branches</h2>
        {branches.length === 0 ? (
          <p className="mt-4 text-muted">No branches yet. Run the database seed or add them in the admin area.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {branches.map((b) => (
              <li key={b.id}>
                <Link href={`/resources?branch=${b.slug}`} className="flex flex-col gap-1 py-4 hover:bg-white sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="w-56 shrink-0 font-serif text-lg font-semibold">{b.name}</span>
                  <span className="text-sm text-muted">{b.subjects.map((s) => s.name).join(", ")}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4" aria-labelledby="formats">
        <h2 id="formats" className="text-2xl font-semibold">Formats</h2>
        <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(TYPE_LABELS).map(([key, label]) => (
            <div key={key}>
              <dt className="font-medium">{label}</dt>
              <dd className="text-sm text-muted">{TYPE_NOTES[key]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm text-muted">
          <Link href="/signup" className="text-brand underline">Create a free account</Link> to save resources and see what you have been studying.
        </p>
      </section>
    </>
  );
}
