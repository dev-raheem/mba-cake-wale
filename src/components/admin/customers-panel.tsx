"use client";

import { useEffect, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { AdminCustomer } from "@/lib/pricing";
import { formatMobile } from "@/lib/account-store";
import { adminFetch, AdminError, formatWhen } from "./admin-api";
import { adminInput, Card, ErrorNote, Loading, Panel } from "./admin-ui";

export function CustomersPanel({ onShowOrders }: { onShowOrders: (phone: string) => void }) {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<{ key: string; customers: AdminCustomer[] } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => setQuery(input.trim()), 350);
    return () => window.clearTimeout(id);
  }, [input]);

  const key = `${query}|${reload}`;
  useEffect(() => {
    let cancelled = false;
    adminFetch<{ customers: AdminCustomer[] }>(`/api/admin/customers?${new URLSearchParams({ q: query })}`)
      .then((data) => {
        if (!cancelled) setResult({ key, customers: data.customers });
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError({ key, message: caught instanceof AdminError ? caught.message : "Couldn't load customers." });
      });
    return () => {
      cancelled = true;
    };
  }, [key, query]);

  const failed = error?.key === key ? error.message : null;

  return (
    <Panel
      title="Customers"
      description="Everyone who has ordered from the website, with their order count and spend. Tap a customer to see their orders."
    >
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa-400" aria-hidden="true" />
        <label htmlFor="customer-search" className="sr-only">
          Search customers
        </label>
        <input
          id="customer-search"
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Name or mobile"
          className={`${adminInput} h-12 pl-10`}
        />
      </div>

      {failed ? (
        <ErrorNote message={failed} onRetry={() => setReload((value) => value + 1)} />
      ) : !result ? (
        <Loading label="Loading customers…" />
      ) : result.customers.length === 0 ? (
        <Card className="py-12 text-center text-sm text-cocoa-600">{query ? "No customers match this search." : "No customers yet."}</Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {result.customers.map((customer) => (
            <li key={customer.phone}>
              <button
                type="button"
                onClick={() => onShowOrders(customer.phone)}
                className="flex w-full items-center gap-4 rounded-3xl bg-white p-4 text-left shadow-soft ring-1 ring-gold-200/60 transition hover:ring-gold-400"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-cocoa-900 font-display text-lg text-gold-300">
                  {customer.name.trim().charAt(0).toUpperCase() || "?"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-cocoa-900">{customer.name}</span>
                  <span className="block text-sm text-cocoa-600">{formatMobile(customer.phone)}</span>
                  <span className="mt-1 block text-xs text-cocoa-500">
                    {customer.orders} {customer.orders === 1 ? "order" : "orders"} · {formatPrice(customer.total)} · last{" "}
                    {formatWhen(customer.lastAt)}
                  </span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-cocoa-400" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
