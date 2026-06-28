import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, MapPin, Briefcase, Wallet, SlidersHorizontal, Globe, Phone, Mail, MessageCircle, Plus, Check, Database, Bot, Star, ExternalLink, Zap } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AISearchAnimation from '../components/lead-finder/AISearchAnimation';
import { db } from '@/lib/db';
import { useToast } from '@/components/ui/use-toast';
import { useCompany } from '@/lib/CompanyContext';

const NVAPI_KEY = import.meta.env.VITE_NVAPI_API_KEY;
const PLACES_KEY = import.meta.env.VITE_GOOGLE_PLACES_KEY;

// Industry → Google Maps search keyword mapping
const INDUSTRY_SEARCH = {
  'Restaurant & F&B': 'restaurant',
  'Real Estate': 'real estate agency',
  'Retail & E-commerce': 'retail shop',
  'Healthcare & Clinics': 'clinic',
  'Education & Training': 'training center',
  'Hospitality & Tourism': 'hotel',
  'Construction & Contracting': 'construction company',
  'Finance & Legal': 'law firm',
};

async function scrapeRealLeads(location, industry, service) {
  if (!PLACES_KEY) throw new Error('VITE_GOOGLE_PLACES_KEY not set in .env');

  const keyword = INDUSTRY_SEARCH[industry] || industry || 'business';
  const query = `${keyword} in ${location || 'Dubai'} UAE`;

  // Places API (New) — single call returns phone + website + rating
  const res = await fetch('/api/places/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': PLACES_KEY,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.nationalPhoneNumber,places.websiteUri,places.primaryType',
    },
    body: JSON.stringify({
      textQuery: query,
      languageCode: 'en',
      regionCode: 'AE',
      maxResultCount: 8,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Google Places error ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();

  if (!data.places?.length) {
    return [];
  }

  return data.places.map(place => ({
    business_name: place.displayName?.text || 'Unknown',
    contact_name: place.displayName?.text || 'Unknown',
    email: '',
    phone: place.nationalPhoneNumber || '',
    industry: industry || 'Business',
    service_needed: service || 'Digital Marketing',
    location: place.formattedAddress || location || 'UAE',
    budget_min: 3000,
    budget_max: 10000,
    match_score: Math.min(99, Math.floor(60 + (place.rating || 3) * 6 + Math.random() * 10)),
    ai_summary: `${place.displayName?.text} has ${place.userRatingCount || 0} Google reviews${place.rating ? ` and a ${place.rating}★ rating` : ''}. Active ${place.primaryType?.replace(/_/g, ' ') || 'business'} in ${location || 'UAE'} — strong candidate for ${service || 'digital marketing'}.`,
    potential_value: Math.floor((3000 + Math.random() * 7000) / 1000) * 1000,
    website: place.websiteUri || '',
    rating: place.rating || null,
    reviews: place.userRatingCount || 0,
    isReal: true,
  }));
}

async function generateLeadsWithAI(location, industry, service, companyName = 'our company') {
  const locationLabel = location || 'UAE';
  const industryLabel = industry || 'any industry';
  const serviceLabel = service || 'digital marketing services';

  const prompt = `You are a business development assistant for ${companyName}, a digital agency offering web design, SEO, social media management, branding, and digital marketing.

Generate 6 realistic B2B leads — businesses in ${locationLabel} in the ${industryLabel} sector that likely need ${serviceLabel}.

Return ONLY a valid JSON array, nothing else, no markdown. Each object must have:
- business_name (string, realistic UAE business name)
- contact_name (string, realistic name of decision maker)
- email (string, professional business email)
- phone (string, UAE format +9715XXXXXXXX)
- industry (string, e.g. "Restaurant", "Real Estate", "Retail")
- service_needed (string, specific service e.g. "Website Redesign", "SEO & Content", "Social Media Management")
- location (string, specific UAE city/area)
- budget_min (number, AED monthly or project budget)
- budget_max (number, AED)
- match_score (number, 70-99)
- ai_summary (string, 1-2 sentences on why they need digital services and their current pain point)
- potential_value (number, estimated project/annual value in AED)

Mix industries and business sizes. Be specific and realistic. Start with [ end with ].`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  let res;
  try {
    res = await fetch('/api/nvidia/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${NVAPI_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'meta/llama-3.1-8b-instruct',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.75,
        max_tokens: 1200,
      }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`NVIDIA API ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  let text = data.choices?.[0]?.message?.content?.trim() || '';
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
  const match = text.match(/\[[\s\S]*\]/);
  if (!match) throw new Error(`No JSON in response. Got: ${text.slice(0, 150)}`);
  return JSON.parse(match[0]);
}

function LeadCard({ lead, index }) {
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleAdd = async () => {
    setAdding(true);
    try {
      await db.entities.Lead.create({
        name: `${lead.contact_name} (${lead.business_name})`,
        email: lead.email,
        phone: lead.phone,
        property_interest: lead.service_needed,
        budget_min: lead.budget_min,
        budget_max: lead.budget_max,
        location: lead.location,
        match_score: lead.match_score,
        ai_summary: lead.ai_summary,
        potential_commission: lead.potential_value,
        status: 'new',
        notes: `Industry: ${lead.industry}`,
      });
      setAdded(true);
      toast({ title: '✓ Lead Added', description: `${lead.business_name} added to pipeline.` });
    } catch {
      toast({ title: 'Error', description: 'Could not add lead.', variant: 'destructive' });
    }
    setAdding(false);
  };

  const scoreColor = lead.match_score >= 90 ? 'text-emerald-600' : lead.match_score >= 75 ? 'text-amber-500' : 'text-muted-foreground';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5, boxShadow: '0 20px 50px rgba(41,171,226,0.12)' }}
      className={`bg-card rounded-3xl p-5 border transition-all shadow-card-light ${added ? 'border-emerald-300 dark:border-emerald-700' : 'border-border'}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow flex-shrink-0">
            <span className="text-base font-black text-white">{lead.business_name?.charAt(0)}</span>
          </div>
          <div>
            <h4 className="text-[13px] font-black text-foreground">{lead.business_name}</h4>
            <p className="text-[11px] text-muted-foreground">{lead.contact_name}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
          <Sparkles size={10} className="text-primary" />
          <span className={`text-[11px] font-black ${scoreColor}`}>{lead.match_score}%</span>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">{lead.industry}</span>
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-muted text-muted-foreground">{lead.service_needed}</span>
      </div>

      {/* Info */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <MapPin size={12} className="text-primary flex-shrink-0" />
          <span>{lead.location}</span>
        </div>
        <div className="flex items-center gap-2 text-[12px]">
          <Wallet size={12} className="text-primary flex-shrink-0" />
          <span className="font-bold text-foreground">
            AED {(lead.budget_min || 0).toLocaleString()} – {(lead.budget_max || 0).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Real lead badge + rating */}
      {lead.isReal && (
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full text-[10px] font-black">
            <Database size={9} /> Real Business
          </span>
          {lead.rating && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500">
              <Star size={9} fill="currentColor" />{lead.rating} ({lead.reviews} reviews)
            </span>
          )}
          {lead.website && (
            <a href={lead.website} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1 text-[10px] font-bold text-primary hover:underline">
              <ExternalLink size={9} /> Website
            </a>
          )}
        </div>
      )}

      {/* AI Insight */}
      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-3 mb-3">
        <div className="flex items-center gap-1.5 mb-1">
          <Sparkles size={10} className="text-primary" />
          <span className="text-[10px] font-black uppercase tracking-wider text-primary">AI Insight</span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">{lead.ai_summary}</p>
      </div>

      {/* Project Value */}
      <div className="flex items-center justify-between py-2 border-t border-border mb-3">
        <span className="text-[11px] text-muted-foreground font-semibold">Est. Project Value</span>
        <span className="text-sm font-black text-foreground">AED {(lead.potential_value || 0).toLocaleString()}</span>
      </div>

      {/* Contact */}
      <div className="flex items-center gap-2 mb-3">
        {lead.phone && (
          <a href={`tel:${lead.phone}`} className="p-2 rounded-xl bg-muted hover:bg-primary/10 hover:text-primary transition-colors">
            <Phone size={13} className="text-muted-foreground" />
          </a>
        )}
        {lead.email && (
          <a href={`mailto:${lead.email}`} className="p-2 rounded-xl bg-muted hover:bg-primary/10 hover:text-primary transition-colors">
            <Mail size={13} className="text-muted-foreground" />
          </a>
        )}
        {lead.phone && (
          <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer"
            className="p-2 rounded-xl bg-muted hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/20 transition-colors">
            <MessageCircle size={13} className="text-muted-foreground" />
          </a>
        )}
      </div>

      {/* CTAs */}
      <div className="flex gap-2 mt-1">
        <motion.button
          whileHover={{ scale: added ? 1 : 1.02 }}
          whileTap={{ scale: added ? 1 : 0.97 }}
          onClick={handleAdd}
          disabled={added || adding}
          className={`flex-1 py-2.5 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-1.5
            ${added
              ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
              : 'bg-muted hover:bg-primary/10 text-foreground'
            }`}
        >
          {added ? <><Check size={13} /> Added</>
            : adding ? <div className="w-3.5 h-3.5 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin" />
            : <><Plus size={13} /> Pipeline</>}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/strategy', {
            state: {
              businessName: lead.business_name,
              location: lead.location,
              industry: lead.industry,
              serviceNeeded: lead.service_needed,
              painPoints: lead.ai_summary,
              budget: lead.budget_min && lead.budget_max
                ? `AED ${lead.budget_min.toLocaleString()}–${lead.budget_max.toLocaleString()}/month`
                : '',
            }
          })}
          className="flex-1 py-2.5 rounded-2xl text-sm font-black btn-primary-grad text-white shadow-blue-glow flex items-center justify-center gap-1.5"
        >
          <Zap size={13} /> Strategy
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function LeadFinder() {
  const [location, setLocation] = useState('');
  const [industry, setIndustry] = useState('');
  const [service, setService] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('ai'); // 'ai' | 'real'
  const { toast } = useToast();
  const { company } = useCompany();
  const companyName = company?.name || 'your company';

  const handleGenerate = () => {
    setError('');
    setIsSearching(true);
    setResults(null);

    const task = mode === 'real'
      ? scrapeRealLeads(location, industry, service)
      : (() => {
          if (!NVAPI_KEY) return Promise.reject(new Error('NVIDIA API key missing. Add VITE_NVAPI_API_KEY to .env file.'));
          return generateLeadsWithAI(location, industry, service, companyName);
        })();

    task
      .then(leads => {
        setIsSearching(false);
        if (!leads.length) {
          setError('No results found for this search. Try a different location or industry.');
        } else {
          setResults(leads);
        }
      })
      .catch(err => {
        setIsSearching(false);
        let msg = err.message || 'Unknown error';
        if (err.name === 'AbortError') msg = 'Request timed out after 60s. NVIDIA API may be slow — try again.';
        else if (msg.includes('Failed to fetch')) msg = 'Network error — make sure you are on localhost:5173 (not 5174). The proxy only runs on the correct port.';
        else if (msg.includes('REQUEST_DENIED')) msg = 'Google Places API denied — enable "Places API (New)" in Google Cloud Console for this key.';
        else if (msg.includes('401') || msg.includes('403')) msg = 'API key invalid or expired. Check Settings → API Integrations.';
        setError(msg);
        toast({ title: 'Lead search failed', description: msg, variant: 'destructive' });
      });
  };

  const handleComplete = () => {};

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">AI Lead Finder</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Find businesses that need {companyName}'s services</p>
          </div>
          <div className="flex items-center gap-1 bg-muted rounded-2xl p-1">
            <button onClick={() => setMode('ai')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-black transition-all
                ${mode === 'ai' ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              <Bot size={12} /> AI Generated
            </button>
            <button onClick={() => setMode('real')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-black transition-all
                ${mode === 'real' ? 'bg-card text-emerald-600 shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              <Database size={12} /> Google Maps
            </button>
          </div>
        </div>
      </motion.div>

      {/* Filter Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-3xl p-5 shadow-card-light"
      >
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={15} className="text-primary" />
          <h3 className="text-sm font-black text-foreground">Search Filters</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Location */}
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1 block">
              <MapPin size={10} className="text-primary" /> Location
            </label>
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="h-11 rounded-2xl border-border/70 text-sm font-semibold">
                <SelectValue placeholder="Any emirate" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Dubai">Dubai</SelectItem>
                <SelectItem value="Abu Dhabi">Abu Dhabi</SelectItem>
                <SelectItem value="Sharjah">Sharjah</SelectItem>
                <SelectItem value="Ajman">Ajman</SelectItem>
                <SelectItem value="RAK">Ras Al Khaimah</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Industry */}
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1 block">
              <Briefcase size={10} className="text-primary" /> Industry
            </label>
            <Select value={industry} onValueChange={setIndustry}>
              <SelectTrigger className="h-11 rounded-2xl border-border/70 text-sm font-semibold">
                <SelectValue placeholder="All industries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Restaurant & F&B">Restaurant & F&B</SelectItem>
                <SelectItem value="Real Estate">Real Estate</SelectItem>
                <SelectItem value="Retail & E-commerce">Retail & E-commerce</SelectItem>
                <SelectItem value="Healthcare & Clinics">Healthcare & Clinics</SelectItem>
                <SelectItem value="Education & Training">Education & Training</SelectItem>
                <SelectItem value="Hospitality & Tourism">Hospitality & Tourism</SelectItem>
                <SelectItem value="Construction & Contracting">Construction & Contracting</SelectItem>
                <SelectItem value="Finance & Legal">Finance & Legal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Service Needed */}
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1 block">
              <Globe size={10} className="text-primary" /> Service Needed
            </label>
            <Select value={service} onValueChange={setService}>
              <SelectTrigger className="h-11 rounded-2xl border-border/70 text-sm font-semibold">
                <SelectValue placeholder="Any service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Website Design & Development">Website Design</SelectItem>
                <SelectItem value="SEO & Content Marketing">SEO & Content</SelectItem>
                <SelectItem value="Social Media Management">Social Media</SelectItem>
                <SelectItem value="Branding & Identity">Branding & Identity</SelectItem>
                <SelectItem value="Paid Ads (Google & Meta)">Paid Ads</SelectItem>
                <SelectItem value="Full Digital Marketing Retainer">Full Retainer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Button */}
          <div className="flex flex-col justify-end">
            <motion.button
              whileHover={{ scale: 1.02, boxShadow: '0 10px 35px rgba(41,171,226,0.38)' }}
              whileTap={{ scale: 0.97 }}
              onClick={handleGenerate}
              disabled={isSearching}
              className="h-11 w-full btn-primary-grad text-white text-sm font-black rounded-2xl flex items-center justify-center gap-2 shadow-blue-glow disabled:opacity-60 transition-all"
            >
              <Sparkles size={15} strokeWidth={2.5} />
              Generate AI Leads
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Error */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-2xl px-5 py-3 text-sm text-destructive font-semibold">
          {error}
        </div>
      )}

      {/* Animation */}
      <AnimatePresence>
        {isSearching && <AISearchAnimation onComplete={handleComplete} />}
      </AnimatePresence>

      {/* Results */}
      <AnimatePresence>
        {results && !isSearching && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-black text-foreground">{results.length} Leads Generated</h2>
                <p className="text-[11px] text-muted-foreground">AI-qualified businesses matching your criteria</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 rounded-full">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Analysis Complete</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {results.map((lead, i) => <LeadCard key={i} lead={lead} index={i} />)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!isSearching && !results && !error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-center py-20">
          <div className="w-16 h-16 rounded-3xl btn-primary-grad flex items-center justify-center mx-auto mb-4 shadow-blue-glow animate-float">
            <Search size={24} className="text-white" />
          </div>
          <h3 className="text-lg font-black text-foreground mb-2">Ready to Find Leads</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Pick an industry and service, hit Generate — AI will find UAE businesses that need {companyName}.
          </p>
        </motion.div>
      )}
    </div>
  );
}
