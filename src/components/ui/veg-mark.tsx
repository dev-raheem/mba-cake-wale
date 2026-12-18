import { cn } from "./cn";

/**
 * The Indian "vegetarian" food mark: a green dot inside a green square.
 * Shown beside the brand name because every MBA CAKE WALE product is pure veg.
 */
export function VegMark({ className, label = "100% Pure Veg" }: { className?: string; label?: string | null }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={cn("size-4 shrink-0", className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {label && <title>{label}</title>}
      <rect x="1.25" y="1.25" width="17.5" height="17.5" rx="2.5" fill="#fff" stroke="#128a3e" strokeWidth="2" />
      <circle cx="10" cy="10" r="4.75" fill="#128a3e" />
    </svg>
  );
}
