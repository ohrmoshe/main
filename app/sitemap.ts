import type { MetadataRoute } from "next"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://watchnlearn.org" },
    { url: "https://watchnlearn.org/terms" },
    { url: "https://watchnlearn.org/privacy" },
  ]
}
