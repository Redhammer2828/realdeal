// Mock prospect pool — stands in for an AI/data-provider lead-discovery API.
// Each entry mimics what a discovery tool (Apollo / Google Places / LinkedIn)
// plus an AI scoring pass would return for the UAE market.

export interface Prospect {
  company_name: string;
  industry: string;
  city: string;
  contact_name: string;
  contact_phone: string;
  website: string;
  estimated_value: number; // AED, AI-estimated deal size
  fit_score: number; // 0-100, AI relevance score
  reason: string; // why AI flagged this prospect
  recommended_service?: string; // Octapus service AI suggests pitching
  opening_line?: string; // AI-written outreach hook
}

export const PROSPECT_INDUSTRIES = [
  "Restaurant",
  "Real Estate",
  "Healthcare Clinic",
  "Retail",
  "Fitness",
  "Beauty & Salon",
] as const;

export const PROSPECT_CITIES = [
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
] as const;

const POOL: Prospect[] = [
  { company_name: "Al Safadi Restaurant", industry: "Restaurant", city: "Dubai", contact_name: "Khalid Mansour", contact_phone: "+971 50 123 4567", website: "alsafadi.ae", estimated_value: 18000, fit_score: 92, reason: "Busy 3-branch chain with no online ordering and a dated single-page site — strong fit for Website Development + Automation." },
  { company_name: "Bayt Al Mandi", industry: "Restaurant", city: "Sharjah", contact_name: "Omar Yusuf", contact_phone: "+971 55 987 1122", website: "—", estimated_value: 12000, fit_score: 78, reason: "High foot traffic, active on Instagram but no website. Easy Branding + Website win." },
  { company_name: "Spice Route Kitchen", industry: "Restaurant", city: "Abu Dhabi", contact_name: "Priya Nair", contact_phone: "+971 52 334 8890", website: "spiceroute.ae", estimated_value: 22000, fit_score: 85, reason: "Expanding to 2 new locations — needs SaaS booking + loyalty platform." },
  { company_name: "Skyline Properties", industry: "Real Estate", city: "Dubai", contact_name: "Ahmed Al Rashid", contact_phone: "+971 50 445 7788", website: "skyline-properties.ae", estimated_value: 60000, fit_score: 95, reason: "Mid-size brokerage with slow legacy CRM — high-value Custom Software + Digital Growth target." },
  { company_name: "Pearl Coast Realty", industry: "Real Estate", city: "Abu Dhabi", contact_name: "Fatima Saeed", contact_phone: "+971 56 220 9911", website: "pearlcoast.ae", estimated_value: 45000, fit_score: 88, reason: "Strong listings, weak lead capture funnel — Marketing Solutions + Automation fit." },
  { company_name: "Urban Nest Estates", industry: "Real Estate", city: "Sharjah", contact_name: "Bilal Haque", contact_phone: "+971 54 778 3344", website: "—", estimated_value: 38000, fit_score: 74, reason: "New agency, no digital presence at all. Full Branding + Website + SaaS package." },
  { company_name: "Aster Family Clinic", industry: "Healthcare Clinic", city: "Dubai", contact_name: "Dr. Reema Haddad", contact_phone: "+971 50 661 2200", website: "asterfamily.ae", estimated_value: 30000, fit_score: 90, reason: "Manual phone bookings only — clear Automation + custom patient portal opportunity." },
  { company_name: "Gulf Dental Center", industry: "Healthcare Clinic", city: "Abu Dhabi", contact_name: "Dr. Sami Khoury", contact_phone: "+971 55 442 7766", website: "gulfdental.ae", estimated_value: 26000, fit_score: 82, reason: "Outdated site, no online appointments. Website + Marketing fit." },
  { company_name: "Wellness Point Polyclinic", industry: "Healthcare Clinic", city: "Sharjah", contact_name: "Dr. Lina Osman", contact_phone: "+971 52 119 5533", website: "—", estimated_value: 21000, fit_score: 70, reason: "No website, relies on walk-ins. Branding + Website starter project." },
  { company_name: "Cedar & Co Boutique", industry: "Retail", city: "Dubai", contact_name: "Mariam Tariq", contact_phone: "+971 56 880 4411", website: "cedarandco.ae", estimated_value: 16000, fit_score: 80, reason: "Instagram-only shop, no e-commerce. SaaS storefront + Content Creation." },
  { company_name: "Desert Bloom Gifts", industry: "Retail", city: "Abu Dhabi", contact_name: "Hassan Ali", contact_phone: "+971 50 334 6677", website: "—", estimated_value: 14000, fit_score: 68, reason: "Seasonal sales spikes, no online store to capture them. E-commerce build." },
  { company_name: "Iron Forge Gym", industry: "Fitness", city: "Dubai", contact_name: "Marcus Daniels", contact_phone: "+971 55 770 1199", website: "ironforge.ae", estimated_value: 24000, fit_score: 86, reason: "Paper-based memberships — Automation + member app is a strong pitch." },
  { company_name: "Pulse Fitness Studio", industry: "Fitness", city: "Sharjah", contact_name: "Aisha Rahman", contact_phone: "+971 54 552 8800", website: "—", estimated_value: 17000, fit_score: 72, reason: "Growing class bookings managed on WhatsApp. SaaS scheduling fit." },
  { company_name: "Glow Beauty Lounge", industry: "Beauty & Salon", city: "Dubai", contact_name: "Nadia Farouk", contact_phone: "+971 50 998 2244", website: "glowlounge.ae", estimated_value: 15000, fit_score: 83, reason: "High rebooking rate, no automated reminders. Automation + Marketing." },
  { company_name: "Velvet Touch Salon", industry: "Beauty & Salon", city: "Abu Dhabi", contact_name: "Sara Mahmoud", contact_phone: "+971 56 443 1100", website: "—", estimated_value: 11000, fit_score: 65, reason: "No website, fully walk-in. Branding + Website entry project." },
];

export interface FindProspectsFilter {
  industry?: string;
  city?: string;
}

/**
 * Filter the prospect pool by industry/city ("Any" = no filter),
 * sorted by AI fit score descending. Pure — easy to test.
 */
export function findProspects(filter: FindProspectsFilter): Prospect[] {
  return POOL.filter((p) => {
    if (filter.industry && filter.industry !== "Any" && p.industry !== filter.industry) return false;
    if (filter.city && filter.city !== "Any" && p.city !== filter.city) return false;
    return true;
  }).sort((a, b) => b.fit_score - a.fit_score);
}
