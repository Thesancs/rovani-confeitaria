"use client";
import { useEffect } from "react";
import { attribution, track } from "@/lib/track";

export function PageTracker() {
  useEffect(() => {
    attribution();
    track("page_view");
  }, []);
  return null;
}
