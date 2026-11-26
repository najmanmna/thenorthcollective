"use client";

import { cn } from "@/lib/utils";
import type { Subcategory } from "@/types/product";

export function SubcategoryFilter({
  subcategories,
  active,
  onChange,
}: {
  subcategories: Subcategory[];
  active?: string;
  onChange: (slug?: string) => void;
}) {
  if (subcategories.length === 0) return null;

  return (
    <div
      role="group"
      aria-label="Filter by subcategory"
      className="flex flex-wrap gap-2 border-b border-ink/10 pb-8"
    >
      <button
        type="button"
        onClick={() => onChange(undefined)}
        className={cn(
          "border px-4 py-1.5 text-xs font-medium tracking-wide uppercase transition-colors",
          !active
            ? "border-ink bg-ink text-ivory"
            : "border-ink/20 text-ink/70 hover:border-ink/50 hover:text-ink"
        )}
      >
        All
      </button>
      {subcategories.map((subcategory) => (
        <button
          key={subcategory.slug}
          type="button"
          onClick={() => onChange(subcategory.slug)}
          className={cn(
            "border px-4 py-1.5 text-xs font-medium tracking-wide uppercase transition-colors",
            active === subcategory.slug
              ? "border-ink bg-ink text-ivory"
              : "border-ink/20 text-ink/70 hover:border-ink/50 hover:text-ink"
          )}
        >
          {subcategory.name}
        </button>
      ))}
    </div>
  );
}
