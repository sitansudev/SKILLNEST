"use client";

import Link from "next/link";
import { useState } from "react";
import { useFormState } from "react-dom";
import Field from "@/components/Field";
import SubmitButton from "@/components/SubmitButton";
import useFormToast from "@/hooks/useFormToast";
import { DIFFICULTY_LABELS, TYPE_LABELS } from "@/lib/utils";

const initial = { ok: false, errors: {}, message: "" };

export default function ResourceForm({ action, resource, taxonomy, categories }) {
  const [state, formAction] = useFormState(action, initial);
  const [type, setType] = useState(resource?.type ?? "NOTE");
  useFormToast(state);
  const e = state.errors;
  const v = resource ?? {};

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <Field label="Title" name="title" defaultValue={v.title} error={e.title} required />
      <Field label="Description" name="description" as="textarea" defaultValue={v.description} error={e.description} hint="Shown in lists and search results." required />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Resource type" name="type" as="select" value={type} onChange={(ev) => setType(ev.target.value)}>
          {Object.entries(TYPE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </Field>
        <Field label="Difficulty" name="difficulty" as="select" defaultValue={v.difficulty ?? "BEGINNER"}>
          {Object.entries(DIFFICULTY_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </Field>
      </div>

      {type === "NOTE" ? (
        <Field label="Note content" name="content" as="textarea" rows={14} defaultValue={v.content ?? ""} error={e.content} hint="Plain text. Line breaks are kept." />
      ) : (
        <Field label="URL" name="url" type="url" defaultValue={v.url ?? ""} error={e.url} hint="Full link starting with https://. YouTube and Vimeo links are embedded." />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Topic" name="topicId" as="select" defaultValue={v.topicId ?? ""} error={e.topicId} required>
          <option value="">Choose a topic</option>
          {taxonomy.map((b) => b.subjects.map((s) => (
            <optgroup key={s.id} label={`${b.name}, ${s.name}`}>
              {s.topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </optgroup>
          )))}
        </Field>
        <Field label="Category" name="categoryId" as="select" defaultValue={v.categoryId ?? ""}>
          <option value="">None</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Field>
      </div>

      <Field label="Tags" name="tags" defaultValue={v.tags?.map((t) => t.name).join(", ") ?? ""} hint="Comma-separated, up to 10." error={e.tags} />
      <Field label="Status" name="status" as="select" defaultValue={v.status ?? "DRAFT"}>
        <option value="DRAFT">Draft (hidden from students)</option>
        <option value="PUBLISHED">Published</option>
      </Field>

      <div className="flex gap-3">
        <SubmitButton pendingText="Saving…">Save resource</SubmitButton>
        <Link href="/admin" className="btn-secondary">Cancel</Link>
      </div>
    </form>
  );
}
