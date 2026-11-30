import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import ResourceFilters from "@/components/ResourceFilters";
import ResourceRow from "@/components/ResourceRow";
import { getTaxonomy, listResources } from "@/services/resources";

export const metadata = { title: "Browse resources" };
export const dynamic = "force-dynamic";

export default async function ResourcesPage({ searchParams }) {
  const [taxonomy, result] = await Promise.all([getTaxonomy(), listResources(searchParams)]);
  const { items, total, page, pageCount } = result;

  const pageHref = (p) => {
    const qs = new URLSearchParams(Object.entries(searchParams).filter(([k, v]) => k !== "page" && typeof v === "string" && v));
    qs.set("page", String(p));
    return `/resources?${qs}`;
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[16rem_1fr]">
      <aside>
        <h1 className="mb-4 text-2xl font-semibold">Resources</h1>
        <ResourceFilters taxonomy={taxonomy} values={searchParams} />
      </aside>
      <section aria-live="polite">
        <p className="mb-4 text-sm text-muted">{total} {total === 1 ? "resource" : "resources"}</p>
        {items.length === 0 ? (
          <EmptyState title="Nothing matches those filters" body="Try a broader search, or clear the filters to see everything that is published." href="/resources" action="Clear filters" />
        ) : (
          <ul>{items.map((r) => <ResourceRow key={r.id} resource={r} />)}</ul>
        )}
        {pageCount > 1 && (
          <nav aria-label="Pagination" className="mt-6 flex items-center gap-3 text-sm">
            {page > 1 && <Link className="btn-secondary" href={pageHref(page - 1)}>Previous</Link>}
            <span className="text-muted">Page {page} of {pageCount}</span>
            {page < pageCount && <Link className="btn-secondary" href={pageHref(page + 1)}>Next</Link>}
          </nav>
        )}
      </section>
    </div>
  );
}
