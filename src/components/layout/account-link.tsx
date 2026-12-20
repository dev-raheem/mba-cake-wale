"use client";

import Link from "next/link";
import { ChevronRight, UserRound } from "lucide-react";
import { firstName, useCustomer } from "@/lib/account-store";
import { cn } from "@/components/ui/cn";

/** Round icon for the phone header; a green dot shows when logged in. */
export function AccountIconLink({ className }: { className?: string }) {
  const customer = useCustomer();
  return (
    <Link
      href="/account"
      aria-label={customer ? `My account and orders, ${customer.name}` : "Login to see your orders"}
      className={cn("relative grid size-11 place-items-center rounded-full text-cocoa-900 transition hover:bg-cream-200", className)}
    >
      <UserRound className="size-[22px]" strokeWidth={1.7} />
      {customer && (
        <span aria-hidden="true" className="absolute top-2 right-2 size-2.5 rounded-full bg-[#1f8f4e] ring-2 ring-cream-50" />
      )}
    </Link>
  );
}

/** "Login" or "Hi, Name" for the laptop header. */
export function AccountPillLink({ className }: { className?: string }) {
  const customer = useCustomer();
  return (
    <Link
      href="/account"
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold text-cocoa-800 transition hover:bg-cream-200",
        className,
      )}
    >
      <UserRound className="size-[20px]" strokeWidth={1.7} aria-hidden="true" />
      <span className="max-w-[9rem] truncate">{customer ? `Hi, ${firstName(customer.name)}` : "Login"}</span>
    </Link>
  );
}

/** Card at the top of the phone menu. */
export function AccountMenuCard({ onNavigate }: { onNavigate?: () => void }) {
  const customer = useCustomer();
  return (
    <Link
      href="/account"
      onClick={onNavigate}
      className="flex items-center gap-4 rounded-2xl bg-cocoa-900 p-4 text-cream-50 shadow-soft transition hover:bg-cocoa-800"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-300 ring-1 ring-gold-500/30">
        <UserRound className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{customer ? `Hi, ${customer.name}` : "Login with mobile number"}</span>
        <span className="block text-xs text-cream-200/75">
          {customer ? "My account & order history" : "See your orders and order faster"}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-gold-300" aria-hidden="true" />
    </Link>
  );
}
