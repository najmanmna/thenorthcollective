import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ShopView } from "@/features/catalog/shop-view";
import { getAllCategories, getAllProducts, getAllSubcategories } from "@/lib/sanity/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const categories = await getAllCategories();
  const category = categories.find((item) => item.slug === slug);

  if (!category) {
    return { title: "Shop at The North Collective" };
  }

  return {
    title: `${category.name} at The North Collective`,
    description: category.description,
  };
}

export default async function ShopCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ q?: string; sub?: string }>;
}) {
  const { category: slug } = await params;
  const { q, sub } = await searchParams;
  const [products, categories, subcategories] = await Promise.all([
    getAllProducts(),
    getAllCategories(),
    getAllSubcategories(),
  ]);

  const category = categories.find((item) => item.slug === slug);

  if (!category) {
    notFound();
  }

  return (
    <ShopView
      products={products}
      categories={categories}
      subcategories={subcategories}
      activeCategory={category.slug}
      query={q}
      subcategory={sub}
    />
  );
}
