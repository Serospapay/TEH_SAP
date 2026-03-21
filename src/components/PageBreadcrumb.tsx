import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type PageBreadcrumbProps = {
  items: BreadcrumbItem[];
  className?: string;
};

/**
 * Навігаційний ланцюжок «Головна › … › Поточна сторінка».
 */
export function PageBreadcrumb({ items, className = "" }: PageBreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <nav
      className={`text-sm text-stone-600 ${className}`}
      aria-label="Навігаційний ланцюжок"
    >
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {i > 0 ? (
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-stone-400"
                  aria-hidden
                />
              ) : null}
              {isLast || !item.href ? (
                <span
                  className={
                    isLast
                      ? "font-medium text-stone-900"
                      : "text-stone-600"
                  }
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="font-medium text-brand-800 underline-offset-2 transition hover:text-brand-950 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-800 focus-visible:ring-offset-2"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
