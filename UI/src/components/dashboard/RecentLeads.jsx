const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { ArrowUpRight, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const statusConfig = {
  new: { label: 'New', cls: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
  contacted: { label: 'Contacted', cls: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' },
  qualified: { label: 'Qualified', cls: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
  negotiation: { label: 'Negotiation', cls: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
  closed_won: { label: 'Won ✓', cls: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  closed_lost: { label: 'Lost', cls: 'bg-red-100 text-red-500 dark:bg-red-900/30 dark:text-red-400' },
};

export default function RecentLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.entities.Lead.list('-created_date', 6).then(d => { setLeads(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.35 }}
      className="bg-card rounded-3xl p-5 border border-border shadow-card-light h-full"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-black text-foreground">Recent Leads</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">Latest pipeline additions</p>
        </div>
        <Link to="/leads">
          <motion.button whileHover={{ scale: 1.05 }} className="flex items-center gap-1 text-xs font-bold text-primary">
            View All <ArrowUpRight size={13} />
          </motion.button>
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-10"><div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
      ) : leads.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-muted-foreground">Use AI Lead Finder to generate leads.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {leads.map((lead, i) => {
            const st = statusConfig[lead.status] || statusConfig.new;
            return (
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-muted/50 transition-colors group cursor-default"
              >
                <div className="w-9 h-9 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow flex-shrink-0">
                  <span className="text-[13px] font-black text-white">{lead.name?.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-foreground truncate">{lead.name}</p>
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    {lead.location && <><MapPin size={9} /><span>{lead.location}</span></>}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
                  {lead.match_score && (
                    <div className="flex items-center gap-0.5 text-[10px] text-primary font-bold">
                      <Sparkles size={9} />{lead.match_score}%
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}