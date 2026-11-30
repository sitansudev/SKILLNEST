"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import useToast from "@/hooks/useToast";

// Fires a one-time toast from a server-provided message, then clears the ?notice query.
export default function FlashToast({ message }) {
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (!message) return;
    toast(message);
    router.replace(pathname, { scroll: false });
  }, [message, toast, router, pathname]);
  return null;
}
