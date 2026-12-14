import type { ReactNode } from "react";
import { cn } from "./cn";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  tone?: "dark" | "light";
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "dark",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={cn("max-w-2xl", centered && "mx-auto text-center", className)}>
      {eyebrow && (
        <p
          className={cn(
            "gold-divider mb-4 text-xs font-bold uppercase tracking-[0.28em]",
            centered ? "justify-center" : "before:hidden",
            tone === "light" ? "text-gold-300" : "text-gold-700",
          )}
        >
          {eyebrow}
        </p>
      )}
      <Heading
        className={cn(
          "text-3xl leading-[1.12] font-medium sm:text-4xl lg:text-[2.75rem]",
          tone === "light" && "text-cream-50",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed sm:text-lg",
            tone === "light" ? "text-cream-200/80" : "text-cocoa-600",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
