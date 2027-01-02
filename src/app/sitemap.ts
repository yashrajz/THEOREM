import type { MetadataRoute } from "next";
import { CORE_SUBJECTS } from "@/lib/catalog-data";

const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const subjects = CORE_SUBJECTS.flatMap((s) => [`/learn/${s.slug}`, ...s.topics.map((t) => `/learn/${s.slug}/${t.slug}`)]);
  return ["", "/dsa", "/dsa/phases", "/learn", "/roadmaps", "/interview-preparation", "/privacy", "/terms", ...subjects].map((path) => ({ url: base + path }));
}
