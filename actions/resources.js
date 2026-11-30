"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/session";
import { fieldErrors, resourceSchema } from "@/lib/validators";
import { createResource, deleteResource, setResourceStatus, updateResource } from "@/services/resources";

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/resources");
  revalidatePath("/");
}

export async function createResourceAction(_prev, formData) {
  const admin = await requireAdmin();
  const parsed = resourceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), message: "Check the highlighted fields." };
  await createResource(parsed.data, admin.id);
  refresh();
  redirect("/admin?notice=created");
}

export async function updateResourceAction(id, _prev, formData) {
  await requireAdmin();
  const parsed = resourceSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, errors: fieldErrors(parsed.error), message: "Check the highlighted fields." };
  const updated = await updateResource(id, parsed.data);
  if (!updated) return { ok: false, errors: {}, message: "This resource no longer exists." };
  refresh();
  redirect("/admin?notice=saved");
}

export async function setStatusAction(id, status, _formData) {
  await requireAdmin();
  if (!["DRAFT", "PUBLISHED"].includes(status)) return;
  await setResourceStatus(id, status);
  refresh();
  redirect(`/admin?notice=${status === "PUBLISHED" ? "published" : "unpublished"}`);
}

export async function deleteResourceAction(id, _formData) {
  await requireAdmin();
  await deleteResource(id).catch(() => null);
  refresh();
  redirect("/admin?notice=deleted");
}
