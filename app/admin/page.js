import Link from "next/link";
import DeleteButton from "@/components/DeleteButton";
import EmptyState from "@/components/EmptyState";
import FlashToast from "@/components/FlashToast";
import { deleteResourceAction, setStatusAction } from "@/actions/resources";
import { requireAdmin } from "@/lib/session";
import { TYPE_LABELS, formatDate } from "@/lib/utils";
import { listAllResources } from "@/services/resources";

export const metadata = { title: "Admin" };
export const dynamic = "force-dynamic";

const NOTICES = {
  created: "Resource created.",
  saved: "Changes saved.",
  published: "Resource published.",
  unpublished: "Resource unpublished.",
  deleted: "Resource deleted.",
};

export default async function AdminPage({ searchParams }) {
  await requireAdmin();
  const resources = await listAllResources();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <FlashToast message={NOTICES[searchParams.notice]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Manage resources</h1>
        <Link href="/admin/resources/new" className="btn-primary">New resource</Link>
      </div>

      {resources.length === 0 ? (
        <div className="mt-8"><EmptyState title="No resources yet" body="Create the first resource, or run the seed script for sample content." href="/admin/resources/new" action="New resource" /></div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded border border-line bg-white">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">All resources</caption>
            <thead className="border-b border-line bg-surface">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Title</th>
                <th scope="col" className="px-4 py-3 font-medium">Topic</th>
                <th scope="col" className="px-4 py-3 font-medium">Type</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 font-medium">Updated</th>
                <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {resources.map((r) => {
                const published = r.status === "PUBLISHED";
                return (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium">{r.title}</td>
                    <td className="px-4 py-3 text-muted">{r.topic.subject.branch.name}, {r.topic.name}</td>
                    <td className="px-4 py-3">{TYPE_LABELS[r.type]}</td>
                    <td className="px-4 py-3">{published ? "Published" : "Draft"}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(r.updatedAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/admin/resources/${r.id}/edit`} className="btn-secondary px-3 py-1">Edit</Link>
                        <form action={setStatusAction.bind(null, r.id, published ? "DRAFT" : "PUBLISHED")}>
                          <button type="submit" className="btn-secondary px-3 py-1">{published ? "Unpublish" : "Publish"}</button>
                        </form>
                        <form action={deleteResourceAction.bind(null, r.id)}><DeleteButton title={r.title} /></form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
