import type { MetadataRoute } from "next";

const SITE_URL = "https://northcollectivestore.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/checkout", "/order-list", "/guide"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
