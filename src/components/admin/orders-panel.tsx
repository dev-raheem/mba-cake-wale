"use client";

import { useEffect, useState } from "react";
import { Phone, RefreshCw, Search, Store, TicketPercent, Truck } from "lucide-react";
import { formatDisplayDate, formatDisplayTime, formatPrice } from "@/lib/format";
import { ORDER_STATUSES, type AdminOrder, type AdminStats, type OrderStatus } from "@/lib/pricing";
import { formatMobile } from "@/lib/account-store";
import { cn } from "@/components/ui/cn";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { adminFetch, AdminError, formatWhen } from "./admin-api";
import { adminInput, Card, ErrorNote, Loading, Panel } from "./admin-ui";

const PAGE = 30;

const statusStyles: Record<OrderStatus, string> = {
  new: "bg-gold-100 text-gold-800 ring-gold-300",
  confirmed: "bg-sky-50 text-sky-800 ring-sky-200",
  completed: "bg-[#eef8f1] text-[#1a5c34] ring-[#bfe3cb]",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};
const statusLabels: Record<OrderStatus, string> = {
  new: "New",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

type OrdersResult = { orders: AdminOrder[]; hasMore: boolean; stats: AdminStats };

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-gold-200/60">
      <p className="text-[11px] font-bold tracking-[0.18em] text-gold-700 uppercase">{label}</p>
      <p className="mt-1 font-display text-2xl text-cocoa-950 sm:text-3xl">{value}</p>
      {sub && <p className="text-xs font-semibold text-cocoa-500">{sub}</p>}
    </div>
  );
}

function OrderCard({
  order,
  onStatus,
  onCustomer,
}: {
  order: AdminOrder;
  onStatus: (status: OrderStatus) => void;
  onCustomer: () => void;
}) {
  const delivery = order.method === "delivery";
  const whatsapp = `https://wa.me/91${order.phone}?text=${encodeURIComponent(
    `Hello ${order.name}, this is MBA CAKE WALE about your order ${order.orderNo}.`,
  )}`;
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-lg font-bold tracking-wide text-cocoa-950">{order.orderNo}</p>
          <p className="text-xs text-cocoa-500">{formatWhen(order.createdAt)}</p>
        </div>
        <label className="sr-only" htmlFor={`status-${order.orderNo}`}>
          Status of {order.orderNo}
        </label>
        <select
          id={`status-${order.orderNo}`}
          value={order.status}
          onChange={(event) => onStatus(event.target.value as OrderStatus)}
          className={cn("h-9 rounded-full border-0 pr-8 pl-3.5 text-xs font-bold ring-1", statusStyles[order.status])}
        >
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {statusLabels[status]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream-100 p-3.5">
        <button type="button" onClick={onCustomer} className="text-left" title="Show all orders from this customer">
          <span className="block font-bold text-cocoa-900 underline decoration-gold-300 underline-offset-4">{order.name}</span>
          <span className="block text-sm text-cocoa-600">{formatMobile(order.phone)}</span>
        </button>
        <div className="flex gap-2">
          <a
            href={`tel:+91${order.phone}`}
            aria-label={`Call ${order.name}`}
            className="grid size-10 place-items-center rounded-full bg-white text-cocoa-800 ring-1 ring-gold-200 hover:ring-gold-400"
          >
            <Phone className="size-4" aria-hidden="true" />
          </a>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp ${order.name}`}
            className="grid size-10 place-items-center rounded-full bg-[#1f8f4e] text-white hover:bg-[#1a7a43]"
          >
            <WhatsAppIcon className="size-[18px]" />
          </a>
        </div>
      </div>

      <ul className="divide-y divide-gold-200/60 text-sm">
        {order.items.map((item, index) => (
          <li key={`${item.slug}-${item.variantId}-${index}`} className="flex justify-between gap-4 py-2.5">
            <span className="text-cocoa-800">
              <span className="font-semibold">{item.quantity} ×</span> {item.name} <span className="text-cocoa-500">({item.variant})</span>
              {item.message && <span className="block text-xs text-cocoa-500">Message on cake: “{item.message}”</span>}
            </span>
            <span className="shrink-0 font-semibold text-cocoa-900">{formatPrice(item.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <div className="space-y-1.5 border-t border-gold-200 pt-3 text-sm">
        {(order.discount > 0 || order.deliveryCharge > 0) && (
          <p className="flex justify-between text-cocoa-600">
            <span>Items total</span>
            <span>{formatPrice(order.subtotal)}</span>
          </p>
        )}
        {order.discount > 0 && (
          <p className="flex justify-between text-[#1a7a43]">
            <span className="inline-flex items-center gap-1.5">
              <TicketPercent className="size-4" aria-hidden="true" />
              <span className="font-mono font-bold">{order.couponCode}</span> ({order.couponPercent}% off)
            </span>
            <span className="font-semibold">−{formatPrice(order.discount)}</span>
          </p>
        )}
        {order.deliveryCharged && (
          <p className="flex justify-between gap-4 text-cocoa-700">
            <span>Delivery charge (Mini & Nano Cakes)</span>
            <span className="font-semibold whitespace-nowrap">
              {order.deliveryCharge > 0 ? formatPrice(order.deliveryCharge) : "Tell the customer"}
            </span>
          </p>
        )}
        <p className="flex items-baseline justify-between">
          <span className="font-bold text-cocoa-900">Total</span>
          <span className="text-right font-display text-2xl text-cocoa-950">
            {formatPrice(order.total)}
            {order.deliveryCharged && order.deliveryCharge === 0 && (
              <span className="block font-sans text-xs font-semibold text-cocoa-500">+ delivery charge</span>
            )}
          </span>
        </p>
      </div>

      <div className="flex gap-2.5 rounded-2xl bg-cream-100 p-3.5 text-sm text-cocoa-700">
        {delivery ? (
          <Truck className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
        ) : (
          <Store className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
        )}
        <div>
          <p className="font-semibold text-cocoa-900">
            {delivery ? "Home delivery" : "Pickup"} · {formatDisplayDate(order.date)}, {formatDisplayTime(order.time)}
          </p>
          <p className="text-cocoa-600">{delivery ? [order.address, order.landmark].filter(Boolean).join(", ") : order.pickupOutlet}</p>
          {order.notes && <p className="mt-1.5 text-cocoa-700">Note: {order.notes}</p>}
        </div>
      </div>
    </Card>
  );
}

export function OrdersPanel({ search, onSearch }: { search: string; onSearch: (value: string) => void }) {
  const [input, setInput] = useState(search);
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [pages, setPages] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<(OrdersResult & { key: string }) | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  // A search started from the Customers tab.
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setInput(search);
    setPages(1);
  }

  // Wait for a pause in typing before searching.
  useEffect(() => {
    if (input === search) return;
    const id = window.setTimeout(() => {
      onSearch(input.trim());
      setPages(1);
    }, 350);
    return () => window.clearTimeout(id);
  }, [input, search, onSearch]);

  const key = JSON.stringify({ search, status, pages, reload });
  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ q: search, status, limit: String(PAGE * pages), offset: "0" });
    adminFetch<OrdersResult>(`/api/admin/orders?${params}`)
      .then((data) => {
        if (!cancelled) setResult({ ...data, key });
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError({ key, message: caught instanceof AdminError ? caught.message : "Couldn't load orders." });
      });
    return () => {
      cancelled = true;
    };
  }, [key, search, status, pages]);

  async function changeStatus(orderNo: string, next: OrderStatus) {
    setStatusError(null);
    const before = result;
    setResult((current) =>
      current ? { ...current, orders: current.orders.map((order) => (order.orderNo === orderNo ? { ...order, status: next } : order)) } : current,
    );
    try {
      await adminFetch(`/api/admin/orders/${encodeURIComponent(orderNo)}`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      setReload((value) => value + 1);
    } catch (caught) {
      setResult(before);
      setStatusError(caught instanceof AdminError ? caught.message : "Couldn't change the status.");
    }
  }

  const loading = result?.key !== key && error?.key !== key;
  const failed = error?.key === key ? error.message : null;
  const stats = result?.stats;

  return (
    <Panel
      title="Orders"
      description="Every order sent from the website, newest first. Change the status as you confirm, deliver or cancel orders."
      actions={
        <button
          type="button"
          onClick={() => setReload((value) => value + 1)}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-cocoa-800 ring-1 ring-gold-200 hover:ring-gold-400"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden="true" /> Refresh
        </button>
      }
    >
      {stats && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Today" value={String(stats.todayCount)} sub={formatPrice(stats.todayTotal)} />
          <Stat label="New, to confirm" value={String(stats.newCount)} />
          <Stat label="All orders" value={String(stats.allCount)} />
          <Stat label="All sales" value={formatPrice(stats.allTotal)} sub="Not counting cancelled" />
        </div>
      )}

      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa-400" aria-hidden="true" />
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <input
            id="order-search"
            type="search"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Order number, name or mobile"
            className={`${adminInput} h-12 pl-10`}
          />
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by status">
          {(["", ...ORDER_STATUSES] as const).map((value) => (
            <button
              key={value || "all"}
              type="button"
              aria-pressed={status === value}
              onClick={() => {
                setStatus(value);
                setPages(1);
              }}
              className={cn(
                "h-9 shrink-0 rounded-full px-4 text-sm font-semibold ring-1 transition",
                status === value ? "bg-cocoa-900 text-cream-50 ring-cocoa-900" : "bg-white text-cocoa-700 ring-gold-200 hover:ring-gold-400",
              )}
            >
              {value ? statusLabels[value] : "All"}
            </button>
          ))}
        </div>
      </div>

      {statusError && <ErrorNote message={statusError} />}
      {failed ? (
        <ErrorNote message={failed} onRetry={() => setReload((value) => value + 1)} />
      ) : !result ? (
        <Loading label="Loading orders…" />
      ) : result.orders.length === 0 ? (
        <Card className="py-12 text-center text-sm text-cocoa-600">
          {search || status ? "No orders match this search." : "No orders yet. They will appear here as customers order."}
        </Card>
      ) : (
        <>
          <ul className="grid gap-4 lg:grid-cols-2">
            {result.orders.map((order) => (
              <li key={order.orderNo}>
                <OrderCard
                  order={order}
                  onStatus={(next) => changeStatus(order.orderNo, next)}
                  onCustomer={() => {
                    setInput(order.phone);
                    onSearch(order.phone);
                  }}
                />
              </li>
            ))}
          </ul>
          {result.hasMore && (
            <button
              type="button"
              onClick={() => setPages((value) => value + 1)}
              disabled={loading}
              className="mx-auto flex h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-cocoa-800 ring-1 ring-gold-200 hover:ring-gold-400 disabled:opacity-60"
            >
              {loading ? "Loading…" : "Show more orders"}
            </button>
          )}
        </>
      )}
    </Panel>
  );
}
