"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

import { useHoverDropdown } from "@/hooks/use-hover-dropdown";
import type { Category, Subcategory } from "@/types/product";

// Plain, non-portaled flyout — see category-strip.tsx for why this avoids
// Radix's DropdownMenu (built for click, not continuous hover).
function ShopNavCategoryItem({
  category,
  subcategories,
  isHovered,
  onHover,
}: {
  category: Category;
  subcategories: Subcategory[];
  isHovered: boolean;
  onHover: () => void;
}) {
  if (subcategories.length === 0) {
    return (
      <Link
        href={`/shop/${category.slug}`}
        onMouseEnter={onHover}
        className="block px-3 py-2 text-sm text-ink transition-colors hover:bg-muted hover:text-bronze"
      >
        {category.name}
      </Link>
    );
  }

  return (
    <div className="relative" onMouseEnter={onHover}>
      <div className="flex items-center justify-between px-3 py-2 text-sm text-ink transition-colors hover:bg-muted hover:text-bronze">
        <Link href={`/shop/${category.slug}`} className="flex-1">
          {category.name}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-50" />
      </div>
      {isHovered && (
        <div className="absolute top-0 left-full z-50 w-56 border border-ink/10 bg-surface py-1 shadow-lg">
          <Link
            href={`/shop/${category.slug}`}
            className="block px-3 py-2 text-sm font-semibold text-bronze hover:bg-muted"
          >
            All {category.name}
          </Link>
          <div className="my-1 border-t border-ink/10" />
          {subcategories.map((subcategory) => (
            <Link
              key={subcategory.slug}
              href={`/shop/${category.slug}?sub=${subcategory.slug}`}
              className="block px-3 py-2 text-sm text-ink transition-colors hover:bg-muted hover:text-bronze"
            >
              {subcategory.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function ShopNavDropdown({
  categories,
  subcategories,
}: {
  categories: Category[];
  subcategories: Subcategory[];
}) {
  const hover = useHoverDropdown();
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  return (
    <div
      className="relative"
      onMouseEnter={hover.onMouseEnter}
      onMouseLeave={() => {
        hover.onMouseLeave();
        setHoveredCategory(null);
      }}
    >
      <button
        type="button"
        className="flex items-center gap-1 outline-none transition-colors hover:text-ink"
      >
        Shop
        <ChevronDown className="h-3.5 w-3.5 opacity-50" />
      </button>
      {hover.open && (
        <div className="absolute top-full left-1/2 z-50 w-56 -translate-x-1/2 border border-ink/10 bg-surface py-1 shadow-lg">
          {categories.map((category) => {
            const categorySubcategories = subcategories.filter(
              (subcategory) => subcategory.category === category.slug
            );

            return (
              <ShopNavCategoryItem
                key={category.slug}
                category={category}
                subcategories={categorySubcategories}
                isHovered={hoveredCategory === category.slug}
                onHover={() => setHoveredCategory(category.slug)}
              />
            );
          })}
          <div className="my-1 border-t border-ink/10" />
          <Link
            href="/shop"
            className="block px-3 py-2 text-sm font-semibold text-bronze hover:bg-muted"
          >
            View All Products
          </Link>
        </div>
      )}
    </div>
  );
}
