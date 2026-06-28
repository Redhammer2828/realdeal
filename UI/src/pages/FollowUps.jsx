const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { CalendarClock, AlertCircle, Clock, CheckCircle2, Plus, Flame } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import moment from 'moment';

const sections = [
  { key: 'overdue', label: 'Overdue', icon: AlertCircle, iconColor: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30', border: 'border-red-200 dark:border-red-800' },
  { key: 'today', label: 'Today', icon: Flame, iconColor: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30', border: 'border-amber-200 dark:border-amber-800' },
  { key: 'upcoming', label: 'Upcoming', icon: CalendarClock, iconColor: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
  { key: 'completed', label: 'Completed', icon: CheckCircle2, iconColor: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30', border: 'border-emerald-200 dark:border-emerald-800' },
];

const priorityConfig = {
  high: 'bg-red-100 dark:bg-red-900/20 text-red-500 dark:text-red-400',
  medium: 'bg-amber-100 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400',
  low: 'bg-muted text-muted-foreground',
};

export default function FollowUps() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', lead_name: '', due_date: '', priority: 'medium' });
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const data = await db.entities.FollowUp.list('-due_date');
    setItems(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.title || !form.due_date) return;
    const now = moment();
    const due = moment(form.due_date);
    let status = 'upcoming';
    if (due.isBefore(now, 'day')) status = 'overdue';
    else if (due.isSame(now, 'day')) status = 'today';
    await db.entities.FollowUp.create({ ...form, status });
    setForm({ title: '', lead_name: '', due_date: '', priority: 'medium' });
    setOpen(false);
    toast({ title: '✓ Follow-up Scheduled' });
    load();
  };

  const markComplete = async (id) => {
    await db.entities.FollowUp.update(id, { status: 'completed' });
    toast({ title: '✓ Marked Complete' });
    load();
  };

  const grouped = sections.map(s => ({ ...s, items: items.filter(it => it.status === s.key) }));
  const total = items.length;
  const done = items.filter(i => i.status === 'completed').length;
  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Follow Ups</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Stay on top of every client conversation</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <motion.button whileHover={{ scale: 1.03, boxShadow: '0 8px 28px rgba(41,171,226,0.35)' }} whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-5 py-2.5 btn-primary-grad text-white text-sm font-black rounded-2xl shadow-blue-glow">
              <Plus size={15} strokeWidth={2.5} /> New Follow Up
            </motion.button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-3xl">
            <DialogHeader><DialogTitle className="font-black">Schedule Follow Up</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-3">
              <Input placeholder="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="rounded-2xl h-11 font-semibold" />
              <Input placeholder="Lead Name (optional)" value={form.lead_name} onChange={e => setForm({...form, lead_name: e.target.value})} className="rounded-2xl h-11 font-semibold" />
              <Input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} className="rounded-2xl h-11 font-semibold" />
              <Select value={form.priority} onValueChange={v => setForm({...form, priority: v})}>
                <SelectTrigger className="rounded-2xl h-11 font-semibold"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                </SelectContent>
              </Select>
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleCreate}
                className="w-full py-3 btn-primary-grad text-white text-sm font-black rounded-2xl shadow-blue-glow">
                Schedule Follow Up
              </motion.button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Progress bar */}
      {total > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-3xl p-5 shadow-card-light">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-black text-foreground">Completion Rate</span>
            <span className="text-lg font-black text-primary">{completionPct}%</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full btn-primary-grad"
            />
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5">{done} of {total} tasks completed</p>
        </motion.div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-7 h-7 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {grouped.map((section, si) => (
            <motion.div
              key={section.key}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: si * 0.08 }}
              className="bg-card rounded-3xl border border-border shadow-card-light p-5"
            >
              <div className="flex items-center gap-2.5 mb-4">
                <div className={`p-2 rounded-2xl ${section.bg}`}>
                  <section.icon size={16} className={section.iconColor} />
                </div>
                <h3 className="text-sm font-black text-foreground">{section.label}</h3>
                <span className={`ml-auto text-[11px] font-black px-2.5 py-0.5 rounded-full border ${section.bg} ${section.iconColor} ${section.border}`}>
                  {section.items.length}
                </span>
              </div>

              {section.items.length === 0 ? (
                <p className="text-xs text-muted-foreground py-6 text-center">No {section.label.toLowerCase()} tasks</p>
              ) : (
                <div className="space-y-2">
                  {section.items.map(item => (
                    <motion.div
                      key={item.id}
                      whileHover={{ x: 2 }}
                      className="flex items-center gap-3 p-3 rounded-2xl hover:bg-muted/40 transition-colors group cursor-default"
                    >
                      {section.key !== 'completed' ? (
                        <button
                          onClick={() => markComplete(item.id)}
                          className="w-5 h-5 rounded-full border-2 border-border group-hover:border-primary transition-colors flex items-center justify-center flex-shrink-0"
                        >
                          <div className="w-2.5 h-2.5 rounded-full bg-transparent group-hover:bg-primary transition-colors" />
                        </button>
                      ) : (
                        <div className="w-5 h-5 rounded-full btn-primary-grad flex items-center justify-center flex-shrink-0">
                          <CheckCircle2 size={11} className="text-white" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className={`text-[13px] font-bold truncate ${section.key === 'completed' ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                          {item.lead_name && <span className="font-semibold">{item.lead_name}</span>}
                          <span>· {moment(item.due_date).format('MMM D, YYYY')}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full capitalize ${priorityConfig[item.priority] || priorityConfig.low}`}>
                        {item.priority}
                      </span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}