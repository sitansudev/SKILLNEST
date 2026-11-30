import { createResourceAction } from "@/actions/resources";
import ResourceForm from "@/components/ResourceForm";
import { requireAdmin } from "@/lib/session";
import { getTaxonomy, listCategories } from "@/services/resources";

export const metadata = { title: "New resource" };
export const dynamic = "force-dynamic";

export default async function NewResourcePage() {
  await requireAdmin();
  const [taxonomy, categories] = await Promise.all([getTaxonomy(), listCategories()]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold">New resource</h1>
      <ResourceForm action={createResourceAction} taxonomy={taxonomy} categories={categories} />
    </div>
  );
}
