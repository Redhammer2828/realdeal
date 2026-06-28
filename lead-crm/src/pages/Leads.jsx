import { db } from '@/lib/db';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Trash2, Phone, Mail, Sparkles, LayoutGrid,
  List, Table2, Plus, MapPin, Briefcase, ChevronDown,
  GripVertical, TrendingUp, DollarSign, Users, Target
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const STAGES = [
  { key: 'new',         label: 'New Lead',      color: '#29ABE2', light: 'bg-blue-50 dark:bg-blue-950/40',     border: 'border-blue-200 dark:border-blue-800',   badge: 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300' },
  { key: 'contacted',   label: 'Contacted',     color: '#F59E0B', light: 'bg-amber-50 dark:bg-amber-950/40',   border: 'border-amber-200 dark:border-amber-800', badge: 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300' },
  { key: 'qualified',   label: 'Qualified',     color: '#8B5CF6', light: 'bg-purple-50 dark:bg-purple-950/40', border: 'border-purple-200 dark:border-purple-800',badge: 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300' },
  { key: 'negotiation', label: 'Negotiation',   color: '#06B6D4', light: 'bg-cyan-50 dark:bg-cyan-950/40',     border: 'border-cyan-200 dark:border-cyan-800',   badge: 'bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300' },
  { key: 'closed_won',  label: 'Closed Won',    color: '#10B981', light: 'bg-emerald-50 dark:bg-emerald-950/40',border: 'border-emerald-200 dark:border-emerald-800',badge:'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300' },
  { key: 'closed_lost', label: 'Closed Lost',   color: '#EF4444', light: 'bg-red-50 dark:bg-red-950/40',       border: 'border-red-200 dark:border-red-800',     badge: 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300' },
];

const fmt = v => !v ? '—' : v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v;
const fmtBudget = (mn, mx) => !mn && !mx ? '—' : `AED ${fmt(mn)}–${fmt(mx)}`;

// ── Kanban Card ──────────────────────────────────────────────────────────────
function KanbanCard({ lead, stage, onMove, onDelete, isDragging, onDragStart, onDragEnd }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: isDragging ? 0.4 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      draggable
      onDragStart={e => { e.dataTransfer.setData('leadId', lead.id); e.dataTransfer.setData('fromStage', lead.status); onDragStart?.(lead.id); }}
      onDragEnd={onDragEnd}
      className="bg-card border border-border rounded-2xl p-4 cursor-grab active:cursor-grabbing shadow-sm hover:shadow-md transition-shadow group select-none"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-[12px] font-black flex-shrink-0"
            style={{ background: stage.color }}>
            {lead.name?.charAt(0)}
          </div>
          <div>
            <p className="text-[12px] font-black text-foreground leading-tight">{lead.name}</p>
            <p className="text-[10px] text-muted-foreground truncate max-w-[120px]">{lead.property_interest || '—'}</p>
          </div>
        </div>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {lead.phone && <a href={`tel:${lead.phone}`} onClick={e => e.stopPropagation()} className="p-1 rounded-lg hover:bg-muted transition-colors"><Phone size={11} className="text-primary" /></a>}
          {lead.email && <a href={`mailto:${lead.email}`} onClick={e => e.stopPropagation()} className="p-1 rounded-lg hover:bg-muted transition-colors"><Mail size={11} className="text-primary" /></a>}
          <button onClick={() => onDelete(lead.id)} className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"><Trash2 size={11} className="text-red-400" /></button>
        </div>
      </div>

      {lead.location && (
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-2">
          <MapPin size={9} className="text-primary flex-shrink-0" />{lead.location}
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-foreground">{fmtBudget(lead.budget_min, lead.budget_max)}</span>
        {lead.match_score && (
          <div className="flex items-center gap-0.5">
            <Sparkles size={9} className="text-primary" />
            <span className="text-[10px] font-black text-primary">{lead.match_score}%</span>
          </div>
        )}
      </div>

      {/* Move stage dropdown */}
      <div className="mt-3 pt-2.5 border-t border-border/60">
        <select
          value={lead.status}
          onChange={e => onMove(lead.id, e.target.value)}
          onClick={e => e.stopPropagation()}
          className="w-full text-[10px] font-bold bg-muted rounded-xl px-2 py-1.5 border-0 outline-none cursor-pointer text-muted-foreground"
        >
          {STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </div>
    </motion.div>
  );
}

// ── Kanban Column ─────────────────────────────────────────────────────────────
function KanbanColumn({ stage, leads, onMove, onDelete, dragOver, onDragOver, onDrop, draggingId }) {
  const total = leads.reduce((s, l) => s + ((l.budget_min || 0) + (l.budget_max || 0)) / 2, 0);
  return (
    <div
      className={`flex flex-col min-w-[260px] w-[260px] rounded-3xl border-2 transition-all ${dragOver ? stage.border + ' ' + stage.light : 'border-border bg-muted/30'}`}
      onDragOver={e => { e.preventDefault(); onDragOver(stage.key); }}
      onDrop={e => { e.preventDefault(); onDrop(e, stage.key); }}
    >
      {/* Column header */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: stage.color }} />
            <span className="text-[12px] font-black text-foreground">{stage.label}</span>
          </div>
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${stage.badge}`}>{leads.length}</span>
        </div>
        {total > 0 && (
          <p className="text-[10px] text-muted-foreground font-semibold">AED {fmt(total)} pipeline</p>
        )}
      </div>

      {/* Cards */}
      <div className="flex-1 px-3 pb-3 space-y-2.5 overflow-y-auto max-h-[calc(100vh-280px)]">
        <AnimatePresence>
          {leads.map(lead => (
            <KanbanCard
              key={lead.id}
              lead={lead}
              stage={stage}
              onMove={onMove}
              onDelete={onDelete}
              isDragging={draggingId === lead.id}
              onDragStart={id => {}}
              onDragEnd={() => {}}
            />
          ))}
        </AnimatePresence>
        {leads.length === 0 && (
          <div className={`border-2 border-dashed rounded-2xl p-4 text-center transition-all ${dragOver ? stage.border : 'border-border/40'}`}>
            <p className="text-[10px] text-muted-foreground font-semibold">Drop here</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [view, setView] = useState('kanban'); // kanban | list | table
  const [dragOverStage, setDragOverStage] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const data = await db.entities.Lead.list('-created_date');
    setLeads(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const moveStage = async (id, status) => {
    await db.entities.Lead.update(id, { status });
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
    toast({ title: 'Stage updated' });
  };

  const deleteLead = async (id) => {
    await db.entities.Lead.delete(id);
    setLeads(prev => prev.filter(l => l.id !== id));
    toast({ title: 'Lead removed' });
  };

  const handleDrop = (e, toStage) => {
    const leadId = e.dataTransfer.getData('leadId');
    if (leadId && toStage) moveStage(leadId, toStage);
    setDragOverStage(null);
    setDraggingId(null);
  };

  const filtered = leads.filter(l =>
    !search || l.name?.toLowerCase().includes(search.toLowerCase()) ||
    l.location?.toLowerCase().includes(search.toLowerCase()) ||
    l.property_interest?.toLowerCase().includes(search.toLowerCase())
  );

  // Summary stats
  const totalValue = leads.reduce((s, l) => s + ((l.budget_min || 0) + (l.budget_max || 0)) / 2, 0);
  const wonLeads = leads.filter(l => l.status === 'closed_won');
  const wonValue = wonLeads.reduce((s, l) => s + ((l.budget_min || 0) + (l.budget_max || 0)) / 2, 0);
  const convRate = leads.length ? Math.round((wonLeads.length / leads.length) * 100) : 0;

  return (
    <div className="space-y-5 h-full">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Pipeline</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{leads.length} deals · AED {fmt(totalValue)} total value</p>
        </div>
        {/* View switcher */}
        <div className="flex items-center gap-1 bg-muted rounded-2xl p-1">
          {[
            { key: 'kanban', icon: LayoutGrid, label: 'Board' },
            { key: 'list',   icon: List,       label: 'List' },
            { key: 'table',  icon: Table2,     label: 'Table' },
          ].map(v => (
            <button
              key={v.key}
              onClick={() => setView(v.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-bold transition-all
                ${view === v.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <v.icon size={13} />{v.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* KPI strip */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Deals', value: leads.length, icon: Users, suffix: '' },
          { label: 'Pipeline Value', value: `AED ${fmt(totalValue)}`, icon: TrendingUp, suffix: '' },
          { label: 'Won Value', value: `AED ${fmt(wonValue)}`, icon: DollarSign, suffix: '' },
          { label: 'Win Rate', value: `${convRate}%`, icon: Target, suffix: '' },
        ].map((k, i) => (
          <div key={k.label} className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center gap-3 shadow-card-light">
            <div className="w-8 h-8 rounded-xl btn-primary-grad flex items-center justify-center flex-shrink-0">
              <k.icon size={14} className="text-white" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground font-semibold">{k.label}</p>
              <p className="text-[14px] font-black text-foreground">{k.value}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="flex items-center gap-2.5 bg-card border border-border rounded-2xl px-4 h-11 shadow-card-light max-w-sm">
        <Search size={14} className="text-muted-foreground flex-shrink-0" />
        <input
          type="text" placeholder="Search deals..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50 text-foreground"
        />
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-7 h-7 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* ── KANBAN VIEW ── */}
          {view === 'kanban' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1"
              onDragStart={e => setDraggingId(e.target.closest('[draggable]')?.dataset?.id)}
              onDragEnd={() => { setDraggingId(null); setDragOverStage(null); }}
            >
              {STAGES.map(stage => (
                <KanbanColumn
                  key={stage.key}
                  stage={stage}
                  leads={filtered.filter(l => (l.status || 'new') === stage.key)}
                  onMove={moveStage}
                  onDelete={deleteLead}
                  dragOver={dragOverStage === stage.key}
                  onDragOver={setDragOverStage}
                  onDrop={handleDrop}
                  draggingId={draggingId}
                />
              ))}
            </motion.div>
          )}

          {/* ── LIST VIEW ── */}
          {view === 'list' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {STAGES.map(stage => {
                const stageLeads = filtered.filter(l => (l.status || 'new') === stage.key);
                if (!stageLeads.length) return null;
                return (
                  <div key={stage.key} className="bg-card border border-border rounded-3xl overflow-hidden shadow-card-light">
                    <div className={`px-5 py-3 flex items-center justify-between ${stage.light} border-b ${stage.border}`}>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: stage.color }} />
                        <span className="text-[12px] font-black text-foreground">{stage.label}</span>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${stage.badge}`}>{stageLeads.length}</span>
                      </div>
                      <span className="text-[11px] font-bold text-muted-foreground">
                        AED {fmt(stageLeads.reduce((s, l) => s + ((l.budget_min || 0) + (l.budget_max || 0)) / 2, 0))} pipeline
                      </span>
                    </div>
                    <div className="divide-y divide-border/50">
                      {stageLeads.map(lead => (
                        <div key={lead.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors group">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-[12px] font-black flex-shrink-0"
                            style={{ background: stage.color }}>
                            {lead.name?.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-bold text-foreground">{lead.name}</p>
                            <p className="text-[10px] text-muted-foreground">{lead.property_interest || '—'} {lead.location ? `· ${lead.location}` : ''}</p>
                          </div>
                          <div className="hidden sm:block text-[12px] font-bold text-foreground">{fmtBudget(lead.budget_min, lead.budget_max)}</div>
                          {lead.match_score && (
                            <div className="flex items-center gap-1">
                              <Sparkles size={10} className="text-primary" />
                              <span className="text-[11px] font-black text-primary">{lead.match_score}%</span>
                            </div>
                          )}
                          <select value={lead.status} onChange={e => moveStage(lead.id, e.target.value)}
                            className="text-[10px] font-bold bg-muted rounded-xl px-2 py-1.5 border-0 outline-none cursor-pointer text-muted-foreground hidden sm:block">
                            {STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                          </select>
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {lead.phone && <a href={`tel:${lead.phone}`} className="p-1.5 rounded-xl hover:bg-primary/10"><Phone size={12} className="text-primary" /></a>}
                            {lead.email && <a href={`mailto:${lead.email}`} className="p-1.5 rounded-xl hover:bg-primary/10"><Mail size={12} className="text-primary" /></a>}
                            <button onClick={() => deleteLead(lead.id)} className="p-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 size={12} className="text-red-400" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="text-center py-16 bg-card border border-border rounded-3xl">
                  <p className="text-sm text-muted-foreground">No leads yet. Use AI Lead Finder to generate leads.</p>
                </div>
              )}
            </motion.div>
          )}

          {/* ── TABLE VIEW ── */}
          {view === 'table' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="bg-card border border-border rounded-3xl shadow-card-light overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      {['Contact', 'Service / Interest', 'Budget', 'Location', 'Stage', 'Score', 'Value', ''].map(h => (
                        <th key={h} className="px-5 py-3.5 text-left text-[10px] font-black uppercase tracking-wider text-muted-foreground whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={8} className="text-center py-16 text-sm text-muted-foreground">No leads found.</td></tr>
                    ) : filtered.map((lead, i) => {
                      const stage = STAGES.find(s => s.key === (lead.status || 'new')) || STAGES[0];
                      return (
                        <motion.tr key={lead.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                          className="border-b border-border/40 last:border-0 hover:bg-muted/20 transition-colors group">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-[11px] font-black flex-shrink-0"
                                style={{ background: stage.color }}>{lead.name?.charAt(0)}</div>
                              <div>
                                <p className="text-[12px] font-bold text-foreground">{lead.name}</p>
                                <p className="text-[10px] text-muted-foreground">{lead.email || '—'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-[12px] text-muted-foreground max-w-[140px] truncate">{lead.property_interest || '—'}</td>
                          <td className="px-5 py-3.5 text-[12px] font-bold text-foreground whitespace-nowrap">{fmtBudget(lead.budget_min, lead.budget_max)}</td>
                          <td className="px-5 py-3.5 text-[12px] text-muted-foreground whitespace-nowrap">{lead.location || '—'}</td>
                          <td className="px-5 py-3.5">
                            <select value={lead.status || 'new'} onChange={e => moveStage(lead.id, e.target.value)}
                              className={`text-[10px] font-black px-2.5 py-1 rounded-full border-0 outline-none cursor-pointer ${stage.badge}`}>
                              {STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                            </select>
                          </td>
                          <td className="px-5 py-3.5">
                            {lead.match_score
                              ? <div className="flex items-center gap-1"><Sparkles size={10} className="text-primary" /><span className="text-[11px] font-black text-primary">{lead.match_score}%</span></div>
                              : <span className="text-muted-foreground">—</span>}
                          </td>
                          <td className="px-5 py-3.5 text-[12px] font-black text-foreground whitespace-nowrap">
                            {lead.potential_commission ? `AED ${lead.potential_commission.toLocaleString()}` : '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {lead.phone && <a href={`tel:${lead.phone}`} className="p-1.5 rounded-xl hover:bg-primary/10"><Phone size={12} className="text-primary" /></a>}
                              {lead.email && <a href={`mailto:${lead.email}`} className="p-1.5 rounded-xl hover:bg-primary/10"><Mail size={12} className="text-primary" /></a>}
                              <button onClick={() => deleteLead(lead.id)} className="p-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 size={12} className="text-red-400" /></button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
