const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, MessageCircle, Sparkles, Plus, Check, Wallet } from 'lucide-react';

import { useToast } from '@/components/ui/use-toast';

export default function LeadCard({ lead, index = 0 }) {
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const { toast } = useToast();

  const handleAdd = async () => {
    setAdding(true);
    try {
      await db.entities.Lead.create({
        name: lead.name, email: lead.email, phone: lead.phone,
        property_interest: lead.property_interest,
        budget_min: lead.budget_min, budget_max: lead.budget_max,
        location: lead.location, match_score: lead.match_score,
        ai_summary: lead.ai_summary, potential_commission: lead.potential_commission,
        status: 'new', source: 'AI Lead Finder',
      });
      setAdded(true);
      toast({ title: '✓ Lead Added', description: `${lead.name} added to your pipeline.` });
    } catch {
      toast({ title: 'Error', description: 'Could not add lead.', variant: 'destructive' });
    }
    setAdding(false);
  };

  const fmtBudget = (min, max) => {
    const f = v => v >= 1000000 ? (v / 1000000).toFixed(0) + 'M' : (v / 1000).toFixed(0) + 'K';
    return `AED ${f(min)} – AED ${f(max)}`;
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
            <span className="text-base font-black text-white">{lead.name.charAt(0)}</span>
          </div>
          <div>
            <h4 className="text-[13px] font-black text-foreground">{lead.name}</h4>
            <p className="text-[11px] text-muted-foreground">{lead.property_interest}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
          <Sparkles size={10} className="text-primary" />
          <span className={`text-[11px] font-black ${scoreColor}`}>{lead.match_score}%</span>
        </div>
      </div>

      {/* Info */}
      <div className="space-y-2 mb-3">
        <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <MapPin size={12} className="text-primary flex-shrink-0" />
          <span>{lead.location}</span>
        </div>
        <div className="flex items-center gap-2 text-[12px]">
          <Wallet size={12} className="text-primary flex-shrink-0" />
          <span className="font-bold text-foreground">{fmtBudget(lead.budget_min, lead.budget_max)}</span>
        </div>
      </div>

      {/* AI Insight */}
      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-3 mb-3">
        <div className="flex items-center gap-1.5 mb-1">
          <Sparkles size={10} className="text-primary" />
          <span className="text-[10px] font-black uppercase tracking-wider text-primary">AI Insight</span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">{lead.ai_summary}</p>
      </div>

      {/* Commission */}
      <div className="flex items-center justify-between py-2 border-t border-border mb-3">
        <span className="text-[11px] text-muted-foreground font-semibold">Est. Commission</span>
        <span className="text-sm font-black text-foreground">AED {(lead.potential_commission || 0).toLocaleString()}</span>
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
          <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-xl bg-muted hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/20 transition-colors">
            <MessageCircle size={13} className="text-muted-foreground" />
          </a>
        )}
      </div>

      {/* CTA */}
      <motion.button
        whileHover={{ scale: added ? 1 : 1.02 }}
        whileTap={{ scale: added ? 1 : 0.97 }}
        onClick={handleAdd}
        disabled={added || adding}
        className={`w-full py-3 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2
          ${added
            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
            : 'btn-primary-grad text-white shadow-blue-glow'
          }`}
      >
        {added ? (
          <><Check size={15} /> Added to Pipeline</>
        ) : adding ? (
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <><Plus size={15} /> Add to Pipeline</>
        )}
      </motion.button>
    </motion.div>
  );
}