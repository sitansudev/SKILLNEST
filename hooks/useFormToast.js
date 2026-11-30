"use client";

import { useEffect } from "react";
import useToast from "@/hooks/useToast";

// Shows a toast whenever a server action returns a new message.
export default function useFormToast(state) {
  const toast = useToast();
  useEffect(() => {
    if (state?.message) toast(state.message, state.ok ? "success" : "error");
  }, [state, toast]);
}
