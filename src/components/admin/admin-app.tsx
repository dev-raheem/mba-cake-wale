"use client";

import { useCallback, useState, type FormEvent } from "react";
import { CakeSlice, ClipboardList, Eye, EyeOff, Loader2, LockKeyhole, LogOut, TicketPercent, Users } from "lucide-react";
import { useHydrated } from "@/lib/cart-store";
import { cn } from "@/components/ui/cn";
import { AdminError, signIn, signOut, useAdminToken } from "./admin-api";
import { adminInput } from "./admin-ui";
import { CustomersPanel } from "./customers-panel";
import { OffersPanel } from "./offers-panel";
import { OrdersPanel } from "./orders-panel";
import { ProductsPanel } from "./products-panel";

function SignIn() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!password) return setError("Please enter the admin password.");
    setBusy(true);
    setError(null);
    try {
      await signIn(password);
    } catch (caught) {
      setError(caught instanceof AdminError ? caught.message : "Couldn't sign in.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-sm rounded-[2rem] bg-white p-7 text-center shadow-soft ring-1 ring-gold-200/60 sm:p-9">
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-cocoa-900 text-gold-300">
        <LockKeyhole className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-3xl font-medium">Admin sign in</h2>
      <p className="mt-2 text-sm text-cocoa-600">For the MBA CAKE WALE team only.</p>
      <label htmlFor="admin-password" className="mt-6 block text-left text-sm font-bold text-cocoa-900">
        Password
      </label>
      <div className="relative mt-1.5">
        <input
          id="admin-password"
          type={show ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "admin-password-error" : undefined}
          className={`${adminInput} h-12 pr-12`}
        />
        <button
          type="button"
          onClick={() => setShow((value) => !value)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-cocoa-500 hover:text-cocoa-900"
        >
          {show ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id="admin-password-error" className="mt-2 text-left text-sm font-semibold text-red-700" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-cocoa-900 text-sm font-bold text-cream-50 shadow-soft hover:bg-cocoa-800 disabled:opacity-60"
      >
        {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Sign in
      </button>
    </form>
  );
}

const tabs = [
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "customers", label: "Customers", icon: Users },
  { id: "products", label: "Products", icon: CakeSlice },
  { id: "offers", label: "Offers", icon: TicketPercent },
] as const;
type Tab = (typeof tabs)[number]["id"];

/** The admin page: sign in, then orders, customers, products (prices, names, photos) and offers. */
export function AdminApp() {
  const hydrated = useHydrated();
  const token = useAdminToken();
  const [tab, setTab] = useState<Tab>("orders");
  const [orderSearch, setOrderSearch] = useState("");
  const onSearch = useCallback((value: string) => setOrderSearch(value), []);

  if (!hydrated) {
    return <div className="mx-auto h-96 max-w-sm animate-pulse rounded-[2rem] bg-white/70 ring-1 ring-gold-200/50" aria-hidden="true" />;
  }
  if (!token) return <SignIn />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Admin sections" className="w-full sm:w-auto">
          {/* Phones: four equal tabs, icon over label. Larger screens: one pill row. */}
          <div className="grid grid-cols-4 gap-1 rounded-3xl bg-white p-1 shadow-soft ring-1 ring-gold-200/60 sm:flex sm:rounded-full">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id ? "page" : undefined}
                onClick={() => setTab(id)}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-[1.25rem] text-[11px] font-semibold transition sm:h-10 sm:flex-row sm:gap-2 sm:rounded-full sm:px-5 sm:text-sm",
                  tab === id ? "bg-cocoa-900 text-cream-50" : "text-cocoa-700 hover:bg-cream-100",
                )}
              >
                <Icon className="size-[18px] sm:size-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </nav>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-cocoa-600 ring-1 ring-gold-200 hover:text-cocoa-900 hover:ring-gold-400"
        >
          <LogOut className="size-4" aria-hidden="true" /> Sign out
        </button>
      </div>

      {tab === "orders" && <OrdersPanel search={orderSearch} onSearch={onSearch} />}
      {tab === "customers" && (
        <CustomersPanel
          onShowOrders={(phone) => {
            setOrderSearch(phone);
            setTab("orders");
          }}
        />
      )}
      {tab === "products" && <ProductsPanel />}
      {tab === "offers" && <OffersPanel />}
    </div>
  );
}
