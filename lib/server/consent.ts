import "server-only";
import { site } from "@/lib/site";

/**
 * Versioned consent texts. The exact version string is stored with each
 * submission so you can prove which wording the consumer accepted.
 * Bump the version whenever the corresponding legal page changes.
 */
export const CONSENT_VERSIONS = {
  terms: `terms-${site.lastUpdated}`,
  privacy: `privacy-${site.lastUpdated}`,
  esign: `esign-${site.lastUpdated}`,
  credit: `fcra-credit-${site.lastUpdated}`,
  ach: `ach-${site.lastUpdated}`,
  tcpa: `tcpa-${site.lastUpdated}`,
} as const;
