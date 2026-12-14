import type { MetadataRoute } from "next";
import { empresaInfo } from "@/lib/data";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/agenda", "/api/", "/login"],
      },
    ],
    sitemap: `${empresaInfo.url}/sitemap.xml`,
    host: empresaInfo.url,
  };
}
