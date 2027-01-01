import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/dsa", "/learn", "/roadmaps", "/interview-preparation"].map((path) => ({ url: base + path }));
}
