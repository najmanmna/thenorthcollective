"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Category, Subcategory } from "@/types/product";

export function CategorySidebar({
  categories,
  subcategories,
  activeCategory,
}: {
  categories: Category[];
  subcategories: Subcategory[];
  activeCategory?: string;
}) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  return (
    <nav aria-label="Shop by category" className="flex flex-col gap-1">
      <span className="mb-3 text-xs font-medium tracking-wide text-bronze uppercase">
        Category
      </span>
      <Link
        href="/shop"
        className={cn(
          "border-l-2 px-4 py-2 text-sm transition-colors",
          !activeCategory
            ? "border-ink font-semibold text-ink"
            : "border-transparent text-ink/60 hover:border-ink/30 hover:text-ink"
        )}
      >
        All Products
      </Link>
      {categories.map((category) => {
        const categorySubcategories = subcategories.filter(
          (subcategory) => subcategory.category === category.slug
        );
        const isActive = activeCategory === category.slug;

        if (categorySubcategories.length === 0) {
          return (
            <Link
              key={category.slug}
              href={`/shop/${category.slug}`}
              className={cn(
                "border-l-2 px-4 py-2 text-sm transition-colors",
                isActive
                  ? "border-ink font-semibold text-ink"
                  : "border-transparent text-ink/60 hover:border-ink/30 hover:text-ink"
              )}
            >
              {category.name}
            </Link>
          );
        }

        const isExpanded = expandedCategory === category.slug;

        return (
          <div key={category.slug}>
            <div
              className={cn(
                "flex items-center border-l-2 transition-colors",
                isActive ? "border-ink" : "border-transparent hover:border-ink/30"
              )}
            >
              <Link
                href={`/shop/${category.slug}`}
                className={cn(
                  "flex-1 px-4 py-2 text-sm transition-colors",
                  isActive ? "font-semibold text-ink" : "text-ink/60 hover:text-ink"
                )}
              >
                {category.name}
              </Link>
              <button
                type="button"
                onClick={(event) => {
                  // Independent of the Link above — expanding shouldn't
                  // navigate, and (inside the mobile filter sheet) shouldn't
                  // trigger the sheet's close-on-click-anywhere behavior.
                  event.stopPropagation();
                  setExpandedCategory(isExpanded ? null : category.slug);
                }}
                aria-label={`${isExpanded ? "Hide" : "Show"} ${category.name} subcategories`}
                aria-expanded={isExpanded}
                className="px-3 py-2 text-ink/40 transition-colors hover:text-bronze"
              >
                <ChevronRight
                  className={cn("h-3.5 w-3.5 transition-transform", isExpanded && "rotate-90")}
                />
              </button>
            </div>
            {isExpanded && (
              <div className="ml-4 flex flex-col gap-0.5 border-l border-ink/10 py-1 pl-2">
                {categorySubcategories.map((subcategory) => (
                  <Link
                    key={subcategory.slug}
                    href={`/shop/${category.slug}?sub=${subcategory.slug}`}
                    className="px-3 py-1.5 text-sm text-ink/60 transition-colors hover:text-bronze"
                  >
                    {subcategory.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
