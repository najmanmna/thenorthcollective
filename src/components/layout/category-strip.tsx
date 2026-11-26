"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

import { useHoverDropdown } from "@/hooks/use-hover-dropdown";
import type { Category, Subcategory } from "@/types/product";

// The strip scrolls horizontally (overflow-x-auto), and a scroll container
// with overflow set on one axis clips the other axis too — so a flyout
// positioned relative to its trigger would get cut off at the strip's own
// height. Portaling it to <body> with a position computed from the
// trigger's actual screen coordinates escapes that clipping entirely. The
// hover hook's close-delay still bridges the trigger→content gap, same as
// it would for a non-portaled element — it doesn't rely on DOM nesting.
function CategoryStripDropdownItem({
  category,
  subcategories,
}: {
  category: Category;
  subcategories: Subcategory[];
}) {
  const hover = useHoverDropdown();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const handleMouseEnter = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setPosition({ top: rect.bottom, left: rect.left });
    }
    hover.onMouseEnter();
  };

  return (
    <div
      className="relative shrink-0"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={hover.onMouseLeave}
    >
      <button
        ref={triggerRef}
        type="button"
        className="flex items-center gap-1 outline-none transition-colors hover:text-ink"
      >
        {category.name}
        <ChevronDown className="h-3 w-3 opacity-50" />
      </button>
      {hover.open &&
        position &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            style={{ position: "fixed", top: position.top, left: position.left }}
            className="z-50 w-56 border border-ink/10 bg-surface py-1 shadow-lg"
            onMouseEnter={hover.onMouseEnter}
            onMouseLeave={hover.onMouseLeave}
          >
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
          </div>,
          document.body
        )}
    </div>
  );
}

export function CategoryStrip({
  categories,
  subcategories,
}: {
  categories: Category[];
  subcategories: Subcategory[];
}) {
  const pathname = usePathname();

  if (pathname.startsWith("/shop") || pathname === "/guide") {
    return null;
  }

  return (
    <div className="sticky top-20 z-40 hidden w-full border-b border-ink/10 bg-surface lg:block">
      <nav
        aria-label="Shop by category"
        className="scrollbar-none mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-3 text-sm font-medium whitespace-nowrap text-ink/70 sm:px-6 lg:px-8"
      >
        <Link
          href="/shop"
          className="shrink-0 transition-colors hover:text-ink"
        >
          All Products
        </Link>
        {categories.map((category) => {
          const categorySubcategories = subcategories.filter(
            (subcategory) => subcategory.category === category.slug
          );

          if (categorySubcategories.length === 0) {
            return (
              <Link
                key={category.slug}
                href={`/shop/${category.slug}`}
                className="shrink-0 transition-colors hover:text-ink"
              >
                {category.name}
              </Link>
            );
          }

          return (
            <CategoryStripDropdownItem
              key={category.slug}
              category={category}
              subcategories={categorySubcategories}
            />
          );
        })}
      </nav>
    </div>
  );
}
