"use client";

import { useContext } from "react";
import { ToastContext } from "@/components/ToastProvider";

export default function useToast() {
  return useContext(ToastContext).toast;
}
