"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toggleBookmarkAction } from "@/actions/bookmarks";
import useToast from "@/hooks/useToast";

export default function BookmarkButton({ resourceId, initialSaved, signedIn }) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, start] = useTransition();
  const toast = useToast();

  if (!signedIn) return <Link href="/login" className="btn-secondary">Log in to save</Link>;

  return (
    <button
      type="button"
      className="btn-secondary"
      aria-pressed={saved}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await toggleBookmarkAction(resourceId);
          if (res.ok) setSaved(res.saved);
          toast(res.message, res.ok ? "success" : "error");
        })
      }
    >
      {saved ? "Saved" : "Save"}
    </button>
  );
}
