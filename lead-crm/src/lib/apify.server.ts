// Apify Google Maps scraper — pulls real UAE businesses by search query.
// Server-only (uses APIFY_TOKEN). Actor: compass/crawler-google-places.
// Docs: https://apify.com/compass/crawler-google-places

export interface ScrapedBusiness {
  company_name: string;
  industry: string;
  city: string;
  contact_phone: string;
  website: string;
}

interface ApifyPlace {
  title?: string;
  phone?: string;
  website?: string;
  city?: string;
  categoryName?: string;
  address?: string;
}

export interface ScrapeArgs {
  industry: string;
  city: string;
  count: number;
}

export async function scrapeBusinesses({ industry, city, count }: ScrapeArgs): Promise<ScrapedBusiness[]> {
  const token = process.env.APIFY_TOKEN;
  if (!token) throw new Error("Missing APIFY_TOKEN");

  const ind = industry === "Any" ? "businesses" : industry;
  const loc = city === "Any" ? "UAE" : `${city}, UAE`;

  const res = await fetch(
    `https://api.apify.com/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items?token=${token}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        searchStringsArray: [`${ind} in ${loc}`],
        maxCrawledPlacesPerSearch: Math.min(count, 12),
        language: "en",
        skipClosedPlaces: true,
      }),
    },
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Apify scrape failed (${res.status}): ${detail}`);
  }

  const places = (await res.json()) as ApifyPlace[];
  return places
    .filter((p) => p.title)
    .slice(0, count)
    .map((p) => ({
      company_name: p.title!,
      industry: p.categoryName || (industry === "Any" ? "Business" : industry),
      city: p.city || (city === "Any" ? "UAE" : city),
      contact_phone: p.phone || "",
      website: p.website || "—",
    }));
}
