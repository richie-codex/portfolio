// Robots rules enabling Google, Safari (Applebot), and Bing indexing for all public routes
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/projects", "/blog", "/contact"],
        disallow: ["/admin", "/portal", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
