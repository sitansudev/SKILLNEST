import { notFound } from "next/navigation";
import { updateResourceAction } from "@/actions/resources";
import ResourceForm from "@/components/ResourceForm";
import { requireAdmin } from "@/lib/session";
import { getResourceById, getTaxonomy, listCategories } from "@/services/resources";

export const metadata = { title: "Edit resource" };
export const dynamic = "force-dynamic";

export default async function EditResourcePage({ params }) {
  await requireAdmin();
  const [resource, taxonomy, categories] = await Promise.all([getResourceById(params.id), getTaxonomy(), listCategories()]);
  if (!resource) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">Edit resource</h1>
      <ResourceForm action={updateResourceAction.bind(null, resource.id)} resource={resource} taxonomy={taxonomy} categories={categories} />
    </div>
  );
}
