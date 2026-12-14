"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Category } from "@/data/catalog-types";
import { cn } from "@/components/ui/cn";

interface CategoryFilterProps {
  categories: Pick<Category, "id" | "name">[];
}

function Chips({ categories, active }: CategoryFilterProps & { active: string | null }) {
  const chips = [{ id: null, name: "All Cakes" }, ...categories];
  return (
    <ul className="no-scrollbar flex gap-2 overflow-x-auto py-3">
      {chips.map((chip) => {
        const selected = chip.id === active;
        return (
          <li key={chip.id ?? "all"} className="shrink-0">
            <Link
              href={chip.id ? `/cakes?category=${chip.id}` : "/cakes"}
              scroll={false}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold whitespace-nowrap ring-1 transition",
                selected
                  ? "bg-cocoa-900 text-cream-50 ring-cocoa-900"
                  : "bg-white text-cocoa-700 ring-gold-200 hover:text-cocoa-950 hover:ring-gold-400",
              )}
            >
              {chip.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Reads ?category= and hides the other category sections (rendered on the server). */
export function CategoryFilter({ categories }: CategoryFilterProps) {
  const requested = useSearchParams().get("category");
  const active = categories.some((category) => category.id === requested) ? requested : null;
  return (
    <>
      {active && (
        // `active` is validated against known ids above, so this CSS is safe.
        <style>{`#cake-catalog [data-category]:not([data-category="${active}"]){display:none}`}</style>
      )}
      <Chips categories={categories} active={active} />
    </>
  );
}

/** Shown while search params are not yet available (prerendered HTML). */
export function CategoryFilterFallback({ categories }: CategoryFilterProps) {
  return <Chips categories={categories} active={null} />;
}
