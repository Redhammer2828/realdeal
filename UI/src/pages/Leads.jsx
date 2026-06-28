const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { Search, Filter, Trash2, Phone, Mail, MapPin, Sparkles } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

const statusConfig = {
  new: { label: 'New', bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
  contacted: { label: 'Contacted', bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-600 dark:text-amber-400' },
  qualified: { label: 'Qualified', bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' },
  negotiation: { label: 'Negotiation', bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
  closed_won: { label: 'Won ✓', bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400' },
  closed_lost: { label: 'Lost', bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-500 dark:text-red-400' },
};

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const data = await db.entities.Lead.list('-created_date');
    setLeads(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await db.entities.Lead.update(id, { status });
    load();
  };

  const deleteLead = async (id) => {
    await db.entities.Lead.delete(id);
    toast({ title: 'Lead removed from pipeline' });
    load();
  };

  const filtered = leads.filter(l => {
    const ms = !search || l.name?.toLowerCase().includes(search.toLowerCase()) || l.location?.toLowerCase().includes(search.toLowerCase());
    const mf = statusFilter === 'all' || l.status === statusFilter;
    return ms && mf;
  });

  const fmtBudget = (min, max) => {
    if (!min && !max) return '—';
    const f = v => v >= 1000000 ? (v / 1000000).toFixed(1) + 'M' : (v / 1000).toFixed(0) + 'K';
    return `AED ${f(min || 0)} – ${f(max || 0)}`;
  };

  const statusCounts = Object.keys(statusConfig).reduce((acc, k) => {
    acc[k] = leads.filter(l => l.status === k).length;
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Property Leads</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{leads.length} total leads in your pipeline</p>
      </motion.div>

      {/* Status summary pills */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
        className="flex flex-wrap gap-2">
        {Object.entries(statusConfig).map(([k, v]) => (
          <button
            key={k}
            onClick={() => setStatusFilter(statusFilter === k ? 'all' : k)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-[11px] font-bold transition-all border
              ${statusFilter === k
                ? `${v.bg} ${v.text} border-current`
                : 'bg-card border-border text-muted-foreground hover:bg-muted'}`}
          >
            <span>{v.label}</span>
            <span className={`${v.bg} ${v.text} px-1.5 py-0 rounded-full text-[10px]`}>{statusCounts[k]}</span>
          </button>
        ))}
      </motion.div>

      {/* Toolbar */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2.5 flex-1 bg-card border border-border rounded-2xl px-4 h-11 shadow-card-light">
          <Search size={15} className="text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50 text-foreground"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-44 h-11 rounded-2xl border-border/70 font-semibold text-sm">
            <Filter size={13} className="mr-2 text-muted-foreground" />
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {Object.entries(statusConfig).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="bg-card rounded-3xl border border-border shadow-card-light overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-7 h-7 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-sm text-muted-foreground">No leads found. Use AI Lead Finder to generate leads.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Lead', 'Budget', 'Location', 'Status', 'Match Score', 'Commission', ''].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-[10px] font-black uppercase tracking-wider text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead, i) => {
                  const st = statusConfig[lead.status] || statusConfig.new;
                  return (
                    <motion.tr
                      key={lead.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-border/40 last:border-0 hover:bg-muted/30 transition-colors group"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow flex-shrink-0">
                            <span className="text-[13px] font-black text-white">{lead.name?.charAt(0)}</span>
                          </div>
                          <div>
                            <p className="text-[13px] font-bold text-foreground">{lead.name}</p>
                            <p className="text-[10px] text-muted-foreground">{lead.property_interest || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-[12px] font-bold text-foreground whitespace-nowrap">{fmtBudget(lead.budget_min, lead.budget_max)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1 text-[12px] text-muted-foreground">
                          {lead.location && <><MapPin size={11} className="text-primary flex-shrink-0" />{lead.location}</>}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Select value={lead.status || 'new'} onValueChange={v => updateStatus(lead.id, v)}>
                          <SelectTrigger className={`h-7 w-32 text-[11px] font-bold rounded-full border-0 ${st.bg} ${st.text}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(statusConfig).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-5 py-4">
                        {lead.match_score ? (
                          <div className="flex items-center gap-1">
                            <Sparkles size={12} className="text-primary" />
                            <span className="text-sm font-black text-primary">{lead.match_score}%</span>
                          </div>
                        ) : '—'}
                      </td>
                      <td className="px-5 py-4 text-[12px] font-black text-foreground whitespace-nowrap">
                        {lead.potential_commission ? `AED ${lead.potential_commission.toLocaleString()}` : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {lead.phone && <a href={`tel:${lead.phone}`} className="p-1.5 rounded-xl hover:bg-primary/10 transition-colors"><Phone size={13} className="text-primary" /></a>}
                          {lead.email && <a href={`mailto:${lead.email}`} className="p-1.5 rounded-xl hover:bg-primary/10 transition-colors"><Mail size={13} className="text-primary" /></a>}
                          <button onClick={() => deleteLead(lead.id)} className="p-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                            <Trash2 size={13} className="text-red-400" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </div>
  );
}