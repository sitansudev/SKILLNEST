import Link from "next/link";
import { notFound } from "next/navigation";
import BookmarkButton from "@/components/BookmarkButton";
import ResourceRow from "@/components/ResourceRow";
import ResourceViewer from "@/components/ResourceViewer";
import { getCurrentUser } from "@/lib/session";
import { DIFFICULTY_LABELS, TYPE_LABELS, formatDate } from "@/lib/utils";
import { getPublishedBySlug, getRelated, isBookmarked, recordView } from "@/services/resources";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const r = await getPublishedBySlug(params.slug);
  return { title: r?.title ?? "Resource not found", description: r?.description };
}

export default async function ResourcePage({ params }) {
  const resource = await getPublishedBySlug(params.slug);
  if (!resource) notFound();

  const user = await getCurrentUser();
  const [related, saved] = await Promise.all([
    getRelated(resource),
    user ? isBookmarked(user.id, resource.id) : false,
    user ? recordView(user.id, resource.id) : null,
  ]);
  const { subject } = resource.topic;

  return (
    <article className="mx-auto max-w-4xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href={`/resources?branch=${subject.branch.slug}`} className="hover:text-brand">{subject.branch.name}</Link>
        {" / "}
        <Link href={`/resources?branch=${subject.branch.slug}&subject=${subject.slug}`} className="hover:text-brand">{subject.name}</Link>
        {" / "}
        <span>{resource.topic.name}</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <h1 className="max-w-2xl text-3xl font-semibold leading-tight">{resource.title}</h1>
        <BookmarkButton resourceId={resource.id} initialSaved={saved} signedIn={Boolean(user)} />
      </div>

      <p className="mt-3 max-w-2xl text-muted">{resource.description}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted">
        <span className="badge">{TYPE_LABELS[resource.type]}</span>
        <span className="badge">{DIFFICULTY_LABELS[resource.difficulty]}</span>
        {resource.category && <span className="badge">{resource.category.name}</span>}
        <span>Published {formatDate(resource.publishedAt ?? resource.createdAt)}</span>
        {resource.author && <span>by {resource.author.name}</span>}
      </div>
      {resource.tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Tags">
          {resource.tags.map((t) => (
            <li key={t.id}><Link href={`/resources?q=${encodeURIComponent(t.name)}`} className="badge hover:border-brand">{t.name}</Link></li>
          ))}
        </ul>
      )}

      <div className="mt-8"><ResourceViewer resource={resource} /></div>

      {related.length > 0 && (
        <section className="mt-12" aria-labelledby="related">
          <h2 id="related" className="mb-4 text-xl font-semibold">Related resources</h2>
          <ul>{related.map((r) => <ResourceRow key={r.id} resource={r} />)}</ul>
        </section>
      )}
    </article>
  );
}
