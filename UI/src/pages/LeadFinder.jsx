import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, MapPin, Building2, Wallet, SlidersHorizontal } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AISearchAnimation from '../components/lead-finder/AISearchAnimation';
import LeadCard from '../components/lead-finder/LeadCard';

const mockLeads = [
  { name: 'Ahmed Al Mansoori', property_interest: 'Luxury Villas', budget_min: 5000000, budget_max: 8000000, location: 'Dubai Hills', match_score: 98, ai_summary: 'High purchasing intent. Recently searched premium communities. Requested multiple valuations in the past 30 days.', potential_commission: 150000, phone: '+971501234567', email: 'ahmed@email.com' },
  { name: 'Fatima Al Hashimi', property_interest: 'Penthouse Apartments', budget_min: 3000000, budget_max: 6000000, location: 'Palm Jumeirah', match_score: 94, ai_summary: 'Active investor with 3 properties in Dubai Marina. Looking to diversify into luxury penthouses.', potential_commission: 120000, phone: '+971502345678', email: 'fatima@email.com' },
  { name: 'Khalid bin Rashid', property_interest: 'Commercial Offices', budget_min: 10000000, budget_max: 15000000, location: 'DIFC', match_score: 91, ai_summary: 'Corporate buyer expanding regional HQ. Pre-approved financing. Decision expected within 2 weeks.', potential_commission: 300000, phone: '+971503456789', email: 'khalid@email.com' },
  { name: 'Sarah Johnson', property_interest: 'Waterfront Apartments', budget_min: 2000000, budget_max: 4000000, location: 'Dubai Creek Harbour', match_score: 89, ai_summary: 'Relocating from London. Seeking luxury waterfront living. Visited 5 properties this month.', potential_commission: 80000, phone: '+971504567890', email: 'sarah@email.com' },
  { name: 'Omar Al Ketbi', property_interest: 'Townhouses', budget_min: 3500000, budget_max: 5500000, location: 'Arabian Ranches', match_score: 87, ai_summary: 'Family buyer upgrading from apartment. Interested in community amenities. Budget recently increased.', potential_commission: 110000, phone: '+971505678901', email: 'omar@email.com' },
  { name: 'Diana Petrova', property_interest: 'Studio & 1BR', budget_min: 800000, budget_max: 1500000, location: 'JVC', match_score: 83, ai_summary: 'First-time investor from Eastern Europe. Strong interest in rental yield. Cash buyer.', potential_commission: 30000, phone: '+971506789012', email: 'diana@email.com' },
];

export default function LeadFinder() {
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [budget, setBudget] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState(null);

  const handleGenerate = () => { setIsSearching(true); setResults(null); };
  const handleComplete = () => { setIsSearching(false); setResults(mockLeads); };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">AI Lead Finder</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Generate qualified buyers using artificial intelligence</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-2xl">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-xs font-bold text-primary">AI Engine Active</span>
          </div>
        </div>
      </motion.div>

      {/* Filter Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-border rounded-3xl p-5 shadow-card-light"
      >
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={15} className="text-primary" />
          <h3 className="text-sm font-black text-foreground">Search Filters</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1 block">
              <MapPin size={10} className="text-primary" /> Location
            </label>
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="h-11 rounded-2xl border-border/70 text-sm font-semibold">
                <SelectValue placeholder="Select area" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dubai">Dubai</SelectItem>
                <SelectItem value="abu-dhabi">Abu Dhabi</SelectItem>
                <SelectItem value="sharjah">Sharjah</SelectItem>
                <SelectItem value="ajman">Ajman</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1 block">
              <Building2 size={10} className="text-primary" /> Property Type
            </label>
            <Select value={propertyType} onValueChange={setPropertyType}>
              <SelectTrigger className="h-11 rounded-2xl border-border/70 text-sm font-semibold">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="villa">Villas</SelectItem>
                <SelectItem value="apartment">Apartments</SelectItem>
                <SelectItem value="penthouse">Penthouses</SelectItem>
                <SelectItem value="townhouse">Townhouses</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1 block">
              <Wallet size={10} className="text-primary" /> Budget Range
            </label>
            <Select value={budget} onValueChange={setBudget}>
              <SelectTrigger className="h-11 rounded-2xl border-border/70 text-sm font-semibold">
                <SelectValue placeholder="Any budget" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0-1m">Under AED 1M</SelectItem>
                <SelectItem value="1m-3m">AED 1M – 3M</SelectItem>
                <SelectItem value="3m-5m">AED 3M – 5M</SelectItem>
                <SelectItem value="5m-10m">AED 5M – 10M</SelectItem>
                <SelectItem value="10m+">AED 10M+</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
                <p className="text-[11px] text-muted-foreground">AI-qualified prospects matching your criteria</p>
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
      {!isSearching && !results && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-center py-20">
          <div className="w-16 h-16 rounded-3xl btn-primary-grad flex items-center justify-center mx-auto mb-4 shadow-blue-glow animate-float">
            <Search size={24} className="text-white" />
          </div>
          <h3 className="text-lg font-black text-foreground mb-2">Ready to Find Leads</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">Set your filters above and click Generate AI Leads to discover qualified buyers across the UAE property market.</p>
        </motion.div>
      )}
    </div>
  );
}