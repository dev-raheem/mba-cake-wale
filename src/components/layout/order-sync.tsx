"use client";

import { useEffect } from "react";
import { syncPendingOrders } from "@/lib/account-store";

/**
 * If an order went out on WhatsApp while the order server was unreachable,
 * send it to the server on a later page load so the admin page has it too.
 */
export function OrderSync() {
  useEffect(() => {
    const id = window.setTimeout(() => void syncPendingOrders(), 2500);
    return () => window.clearTimeout(id);
  }, []);
  return null;
}
