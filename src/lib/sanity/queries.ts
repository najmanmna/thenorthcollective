import type { Availability, Category, Product, Subcategory } from "@/types/product";
import { sanityClient } from "./client";
import { urlFor } from "./image";

// Categories change rarely; products a bit more often. Longer revalidate
// windows mean most requests are served from Next's Data Cache instead of
// hitting Sanity directly, which matters on Cloudflare Workers where every
// live fetch is a subrequest against the platform's per-request limits —
// and, more importantly, every cache write below this TTL is a KV `put()`
// against the account's daily write quota. 30 minutes is still fast enough
// for a small catalog that changes a few times a day.
const CATEGORIES_REVALIDATE_SECONDS = 3600;
const PRODUCTS_REVALIDATE_SECONDS = 1800;
const HERO_BANNERS_REVALIDATE_SECONDS = 300;

type RawImage =
  | {
      asset?: { _ref: string };
      hotspot?: { x: number; y: number };
    }
  | null
  | undefined;

type RawCategory = {
  name: string;
  slug: { current: string };
  description: string;
  image: RawImage;
};

type RawSubcategory = {
  name: string;
  slug: { current: string };
  category: { slug: { current: string } } | null;
};

type RawProduct = {
  name: string;
  slug: { current: string };
  brand: string;
  price: number;
  availability: Availability;
  category: { slug: { current: string } } | null;
  subcategory: { slug: { current: string } } | null;
  image: RawImage;
  featured: boolean | null;
  isNew: boolean | null;
  description: string | null;
};

const PRODUCT_FIELDS = `
  name, slug, brand, price, availability, image, featured, isNew, description,
  "category": category->{ slug },
  "subcategory": subcategory->{ slug }
`;

const CATEGORIES_QUERY = `*[_type == "category"] | order(order asc){ name, slug, description, image }`;
const SUBCATEGORIES_QUERY = `*[_type == "subcategory"] | order(order asc){ name, slug, "category": category->{ slug } }`;
const PRODUCTS_QUERY = `*[_type == "product"]{ ${PRODUCT_FIELDS} }`;
const HERO_BANNERS_QUERY = `*[_type == "heroBanner"] | order(order asc){
  _id, alt, link, image,
  "dimensions": image.asset->metadata.dimensions
}`;
const RETAILER_LOGOS_QUERY = `*[_type == "retailerLogo"] | order(order asc){
  _id, name,
  "url": logo.asset->url,
  "dimensions": logo.asset->metadata.dimensions
}`;
const RETAILER_LOGOS_REVALIDATE_SECONDS = 3600;

function mapImage(image: RawImage): string {
  return image?.asset ? urlFor(image).width(1000).fit("max").url() : "";
}

function mapProduct(raw: RawProduct): Product {
  return {
    id: raw.slug.current,
    name: raw.name,
    brand: raw.brand,
    price: raw.price,
    availability: raw.availability,
    image: mapImage(raw.image),
    category: raw.category?.slug.current ?? "",
    subcategory: raw.subcategory?.slug.current ?? undefined,
    featured: raw.featured ?? false,
    isNew: raw.isNew ?? false,
    description: raw.description ?? undefined,
  };
}

export async function getAllCategories(): Promise<Category[]> {
  const raw = await sanityClient.fetch<RawCategory[]>(
    CATEGORIES_QUERY,
    {},
    { next: { revalidate: CATEGORIES_REVALIDATE_SECONDS } }
  );
  return raw.map((category) => ({
    slug: category.slug.current,
    name: category.name,
    description: category.description,
    image: category.image?.asset ? mapImage(category.image) : undefined,
  }));
}

export async function getAllSubcategories(): Promise<Subcategory[]> {
  // Shorter window than categories — subcategories are likely to be added
  // and tweaked more often, especially while the taxonomy is still being
  // built out, so this matches the product revalidate cadence instead.
  const raw = await sanityClient.fetch<RawSubcategory[]>(
    SUBCATEGORIES_QUERY,
    {},
    { next: { revalidate: PRODUCTS_REVALIDATE_SECONDS } }
  );
  return raw
    .filter((subcategory): subcategory is RawSubcategory & { category: { slug: { current: string } } } =>
      Boolean(subcategory.category)
    )
    .map((subcategory) => ({
      slug: subcategory.slug.current,
      name: subcategory.name,
      category: subcategory.category.slug.current,
    }));
}

export async function getAllProducts(): Promise<Product[]> {
  const raw = await sanityClient.fetch<RawProduct[]>(
    PRODUCTS_QUERY,
    {},
    { next: { revalidate: PRODUCTS_REVALIDATE_SECONDS } }
  );
  return raw.map(mapProduct);
}

// Deliberately built on getAllProducts() rather than a per-slug Sanity
// query. A dedicated query per product slug means a dedicated cache entry
// per product, and each one rewriting to the incremental cache on its own
// revalidate cycle multiplies write volume with catalog size. Reusing the
// single shared products cache entry keeps that at one write regardless of
// how many products or product-page views there are.
export async function getProductWithRelated(
  slug: string
): Promise<{ product: Product; related: Product[] } | null> {
  const products = await getAllProducts();
  const product = products.find((item) => item.id === slug);
  if (!product) return null;

  const related = products
    .filter((item) => item.category === product.category && item.id !== product.id)
    .slice(0, 4);

  return { product, related };
}

export type HeroBanner = {
  id: string;
  url: string;
  alt: string;
  link: string;
  // Actual source image aspect ratio (width / height), so the mobile crop
  // box can match it exactly and never cut off any of the image, no matter
  // what shape banner an admin uploads.
  aspectRatio: number;
  // Normalized 0-1 focal point from the Sanity hotspot, used to derive
  // object-position so the admin-set focal point stays in frame across
  // every crop, mobile's narrower aspect included.
  hotspot: { x: number; y: number } | null;
};

export async function getHeroBanners(): Promise<HeroBanner[]> {
  const raw = await sanityClient.fetch<
    {
      _id: string;
      alt: string;
      link: string | null;
      image: RawImage;
      dimensions: { width: number; height: number } | null;
    }[]
  >(HERO_BANNERS_QUERY, {}, { next: { revalidate: HERO_BANNERS_REVALIDATE_SECONDS } });

  return raw
    .filter(
      (banner): banner is typeof banner & { image: NonNullable<RawImage> } =>
        Boolean(banner.image?.asset)
    )
    .map((banner) => ({
      id: banner._id,
      url: urlFor(banner.image).width(1920).fit("max").url(),
      alt: banner.alt,
      aspectRatio:
        banner.dimensions && banner.dimensions.height > 0
          ? banner.dimensions.width / banner.dimensions.height
          : 16 / 9,
      link: banner.link || "/shop",
      hotspot: banner.image.hotspot
        ? { x: banner.image.hotspot.x, y: banner.image.hotspot.y }
        : null,
    }));
}

export type RetailerLogo = {
  id: string;
  name: string;
  url: string;
  width: number;
  height: number;
};

export async function getRetailerLogos(): Promise<RetailerLogo[]> {
  const raw = await sanityClient.fetch<
    {
      _id: string;
      name: string;
      url: string | null;
      dimensions: { width: number; height: number } | null;
    }[]
  >(RETAILER_LOGOS_QUERY, {}, { next: { revalidate: RETAILER_LOGOS_REVALIDATE_SECONDS } });

  return raw
    .filter((logo): logo is typeof logo & { url: string } => Boolean(logo.url))
    .map((logo) => ({
      id: logo._id,
      name: logo.name,
      url: logo.url,
      width: logo.dimensions?.width ?? 120,
      height: logo.dimensions?.height ?? 32,
    }));
}
