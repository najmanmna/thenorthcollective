"use client";

import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

import type { Category, Product, Subcategory } from "@/types/product";
import { CategorySidebar } from "./category-sidebar";
import { LiveProductGrid } from "./live-product-grid";
import { SubcategoryFilter } from "./subcategory-filter";

export function ShopView({
  products,
  categories,
  subcategories,
  activeCategory,
  query: initialQuery,
  subcategory: initialSubcategory,
}: {
  products: Product[];
  categories: Category[];
  subcategories: Subcategory[];
  activeCategory?: string;
  query?: string;
  subcategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [activeSubcategory, setActiveSubcategory] = useState(initialSubcategory);

  // Client-side navigation between category pages can keep this component
  // mounted, so a subcategory picked under one category has to be cleared
  // when the active category changes — otherwise it can silently filter the
  // new category's products against a subcategory slug that doesn't exist
  // there. Skip the very first run so a deep link (?sub=...) isn't clobbered
  // the instant it's seeded into state.
  const previousCategoryRef = useRef(activeCategory);
  useEffect(() => {
    if (previousCategoryRef.current !== activeCategory) {
      setActiveSubcategory(undefined);
      previousCategoryRef.current = activeCategory;
    }
  }, [activeCategory]);

  const activeCategoryData = categories.find(
    (category) => category.slug === activeCategory
  );

  const categorySubcategories = activeCategory
    ? subcategories.filter((subcategory) => subcategory.category === activeCategory)
    : [];

  const categoryProducts = activeCategory
    ? products.filter((product) => product.category === activeCategory)
    : products;

  const visibleProducts = activeSubcategory
    ? categoryProducts.filter((product) => product.subcategory === activeSubcategory)
    : categoryProducts;

  return (
    <div className="bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-3 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left">
          <div className="flex flex-col gap-3">
            <h1 className="font-display text-3xl text-ink sm:text-4xl md:text-5xl">
              {activeCategoryData
                ? activeCategoryData.name
                : "The Full Collection"}
            </h1>
            {activeCategoryData && (
              <p className="max-w-xl text-sm text-stone sm:text-base">
                {activeCategoryData.description}
              </p>
            )}
          </div>

          <div className="hidden w-full max-w-xs items-center border border-ink/20 bg-surface focus-within:border-ink/50 lg:flex">
            <Search className="ml-4 h-4 w-4 shrink-0 text-bronze" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products or brands"
              aria-label="Search products or brands"
              className="w-full bg-transparent px-4 py-3 text-sm text-ink placeholder:text-stone focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-12 lg:grid lg:grid-cols-[220px_1fr] lg:items-start lg:gap-12">
          <aside className="hidden lg:block">
            <CategorySidebar
              categories={categories}
              subcategories={subcategories}
              activeCategory={activeCategory}
            />
          </aside>

          <div className="flex flex-col gap-8">
            <SubcategoryFilter
              subcategories={categorySubcategories}
              active={activeSubcategory}
              onChange={setActiveSubcategory}
            />
            <LiveProductGrid
              products={visibleProducts}
              categories={categories}
              subcategories={subcategories}
              query={query}
              onQueryChange={setQuery}
              activeCategory={activeCategory}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
