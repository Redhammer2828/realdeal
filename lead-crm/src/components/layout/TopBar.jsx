import { db } from '@/lib/db'

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, Sun, Moon, Menu, Plus, LogOut, X, Loader2 } from 'lucide-react';

import { useTheme } from '@/lib/ThemeContext';
import { useAuth } from '@/lib/AuthContext';
import { useToast } from '@/components/ui/use-toast';

function AddLeadModal({ open, onClose }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', property_interest: '',
    location: '', budget_min: '', budget_max: '', status: 'new',
    source: 'manual', notes: '',
  });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) { toast({ title: 'Name is required', variant: 'destructive' }); return; }
    setSaving(true);
    try {
      await db.entities.Lead.create({
        ...form,
        budget_min: form.budget_min ? Number(form.budget_min) : null,
        budget_max: form.budget_max ? Number(form.budget_max) : null,
      });
      toast({ title: '✓ Lead added', description: `${form.name} added to pipeline.` });
      setForm({ name: '', email: '', phone: '', property_interest: '', location: '', budget_min: '', budget_max: '', status: 'new', source: 'manual', notes: '' });
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setSaving(false);
  };

  if (!open) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="w-full max-w-lg bg-card border border-border rounded-3xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-border">
            <div>
              <h2 className="text-base font-black text-foreground">Add New Lead</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">Add a prospect to your pipeline</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-muted transition-colors">
              <X size={16} className="text-muted-foreground" />
            </button>
          </div>

          {/* Form */}
          <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Full Name *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)}
                  placeholder="e.g. Ahmed Al Mansoori"
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground/50" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Email</label>
                <input value={form.email} onChange={e => set('email', e.target.value)}
                  type="email" placeholder="email@example.com"
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground/50" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Phone</label>
                <input value={form.phone} onChange={e => set('phone', e.target.value)}
                  placeholder="+971 50 000 0000"
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground/50" />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Service / Interest</label>
                <input value={form.property_interest} onChange={e => set('property_interest', e.target.value)}
                  placeholder="e.g. Website Design, SEO, Social Media..."
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground/50" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Location</label>
                <input value={form.location} onChange={e => set('location', e.target.value)}
                  placeholder="e.g. Dubai Marina"
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground/50" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Source</label>
                <select value={form.source} onChange={e => set('source', e.target.value)}
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground cursor-pointer">
                  {['manual','chatbot','web_form','phone','social_media','email_campaign','referral'].map(s => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Budget Min (AED)</label>
                <input value={form.budget_min} onChange={e => set('budget_min', e.target.value)}
                  type="number" placeholder="3000"
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground/50" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Budget Max (AED)</label>
                <input value={form.budget_max} onChange={e => set('budget_max', e.target.value)}
                  type="number" placeholder="10000"
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground/50" />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Stage</label>
                <select value={form.status} onChange={e => set('status', e.target.value)}
                  className="w-full h-10 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground cursor-pointer">
                  {[['new','New Lead'],['contacted','Contacted'],['qualified','Qualified'],['negotiation','Negotiation'],['closed_won','Closed Won'],['closed_lost','Closed Lost']].map(([v,l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Notes</label>
                <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
                  placeholder="Any additional context..."
                  rows={2}
                  className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground placeholder:text-muted-foreground/50 resize-none" />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-border flex items-center gap-3">
            <button onClick={onClose} className="flex-1 h-10 rounded-2xl border border-border text-sm font-bold text-muted-foreground hover:bg-muted transition-colors">
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={handleSave} disabled={saving}
              className="flex-1 h-10 btn-primary-grad text-white text-sm font-black rounded-2xl flex items-center justify-center gap-2 shadow-blue-glow disabled:opacity-60"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
              {saving ? 'Saving…' : 'Add Lead'}
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}

export default function TopBar({ onMenuToggle }) {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [addLeadOpen, setAddLeadOpen] = useState(false);
  const menuRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();

  useEffect(() => {
    const handler = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
  }, []);

  return (
    <>
      <AddLeadModal open={addLeadOpen} onClose={() => setAddLeadOpen(false)} />

      <div className="flex items-center gap-3 px-6 py-4">
        <button onClick={onMenuToggle} className="lg:hidden p-2.5 rounded-2xl bg-card border border-border shadow-card-light">
          <Menu size={18} className="text-foreground" />
        </button>

        <motion.div whileFocus={{ scale: 1.01 }}
          className="flex-1 flex items-center gap-2.5 bg-card border border-border rounded-2xl px-4 h-11 shadow-card-light max-w-sm">
          <Search size={15} className="text-muted-foreground flex-shrink-0" />
          <input type="text" placeholder="Search leads, agents..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50 text-foreground" />
          <kbd className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded-lg bg-muted font-mono text-muted-foreground border border-border">⌘K</kbd>
        </motion.div>

        <div className="flex items-center gap-2 ml-auto">
          <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={toggleTheme}
            className={`relative p-2.5 rounded-2xl border transition-all duration-300 shadow-card-light
              ${theme === 'dark' ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-card border-border text-muted-foreground hover:text-foreground'}`}>
            <AnimatedThemeIcon theme={theme} />
          </motion.button>

          <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
            className="relative p-2.5 rounded-2xl bg-card border border-border shadow-card-light">
            <Bell size={17} className="text-muted-foreground" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-card animate-pulse-ring" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 8px 32px rgba(41,171,226,0.4)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setAddLeadOpen(true)}
            className="hidden sm:flex items-center gap-2 px-4 py-2.5 btn-primary-grad text-white text-sm font-bold rounded-2xl shadow-blue-glow"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>New Lead</span>
          </motion.button>

          <div className="relative flex items-center gap-2.5 pl-2 border-l border-border ml-1" ref={menuRef}>
            <div className="hidden md:block text-right">
              <p className="text-[13px] font-bold text-foreground leading-tight">{user?.full_name?.split(' ')[0] || 'User'}</p>
              <p className="text-[10px] text-muted-foreground">Admin</p>
            </div>
            <motion.button whileHover={{ scale: 1.05 }} onClick={() => setMenuOpen(o => !o)}
              className="w-9 h-9 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow">
              <span className="text-white text-sm font-black">{user?.full_name?.charAt(0) || 'U'}</span>
            </motion.button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }} transition={{ duration: 0.15 }}
                  className="absolute right-0 top-12 w-44 bg-card border border-border rounded-2xl shadow-lg py-1.5 z-50">
                  <div className="px-4 py-2 border-b border-border mb-1">
                    <p className="text-xs font-bold text-foreground truncate">{user?.email || 'Admin'}</p>
                  </div>
                  <button onClick={() => { setMenuOpen(false); logout(); }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors font-semibold">
                    <LogOut size={15} /> Sign out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}

function AnimatedThemeIcon({ theme }) {
  return (
    <motion.div key={theme} initial={{ rotate: -30, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
      {theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
    </motion.div>
  );
}
