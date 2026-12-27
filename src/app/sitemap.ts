import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

/** Everything but the landing page needs an account */
export default function sitemap(): MetadataRoute.Sitemap {
    return [{ url: SITE_URL }];
}
