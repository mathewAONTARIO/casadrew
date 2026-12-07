"use client";

import { useEffect } from "react";

export default function ClearCart({
  sessionId,
}: {
  sessionId: string;
}) {
  useEffect(() => {
    try {
      const key = `casadrew_completed_${sessionId}`;

      if (!localStorage.getItem(key)) {
        localStorage.removeItem("casadrew_cart");
        localStorage.removeItem("casadrew_cart_v2");
        localStorage.removeItem("casadrew_delivery");
        localStorage.setItem(key, "true");
      }
    } catch {
      console.error("Could not clear cart");
    }
  }, [sessionId]);

  return null;
}