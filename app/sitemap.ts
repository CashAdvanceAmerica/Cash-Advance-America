import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/loan-options", "/get-pre-qualified", "/apply", "/legal/privacy", "/legal/terms", "/legal/security", "/legal/disclosures", "/legal/e-sign-consent", "/legal/credit-authorization"];
  return paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
