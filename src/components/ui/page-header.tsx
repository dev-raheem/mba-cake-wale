import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "./container";

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  crumbs?: { label: string; href?: string }[];
  children?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, crumbs = [], children }: PageHeaderProps) {
  const trail = [{ label: "Home", href: "/" }, ...crumbs];
  return (
    <section className="bg-paper relative overflow-hidden border-b border-gold-200/50">
      <div aria-hidden="true" className="absolute -top-24 -right-24 size-80 rounded-full bg-gold-200/30 blur-3xl" />
      <Container className="relative py-14 sm:py-20">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-cocoa-500">
            {trail.map((crumb, index) => (
              <li key={crumb.label} className="flex items-center gap-1.5">
                {index > 0 && <ChevronRight className="size-3.5 text-gold-500" aria-hidden="true" />}
                {crumb.href && index < trail.length - 1 ? (
                  <Link href={crumb.href} className="hover:text-gold-700">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-cocoa-800">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <p className="gold-divider mt-8 text-xs font-bold tracking-[0.28em] text-gold-700 uppercase before:hidden">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl leading-[1.08] font-medium sm:text-5xl lg:text-6xl">{title}</h1>
        {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-cocoa-600 sm:text-lg">{description}</p>}
        {children}
      </Container>
    </section>
  );
}
