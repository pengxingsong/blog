import { apiGet, type SiteSettings } from "@/lib/api";

const FALLBACK = "内容站";

export async function loadSiteName(): Promise<string> {
  try {
    const settings = await apiGet<SiteSettings>("/api/settings");
    const name = settings.siteName?.trim();
    return name || FALLBACK;
  } catch {
    return FALLBACK;
  }
}
