import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/events/`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/events/gear-recall/`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact/`, changeFrequency: "yearly", priority: 0.6 },
  ];
}
