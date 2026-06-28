const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { TrendingUp, Award, Wallet, Target, Plus, User, Star } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';

export default function Agents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', specialty: '' });
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const data = await db.entities.Agent.list('-created_date');
    setAgents(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name) return;
    await db.entities.Agent.create({
      ...form,
      performance_score: Math.floor(Math.random() * 20) + 80,
      deals_closed: Math.floor(Math.random() * 30),
      pipeline_value: Math.floor(Math.random() * 5000000),
      commission_generated: Math.floor(Math.random() * 1000000),
      status: 'active',
    });
    setForm({ name: '', email: '', phone: '', specialty: '' });
    setOpen(false);
    toast({ title: '✓ Agent Added', description: `${form.name} has been added to your team.` });
    load();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Agents</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage your elite broker team · {agents.length} active</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <motion.button whileHover={{ scale: 1.03, boxShadow: '0 8px 28px rgba(41,171,226,0.35)' }} whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-5 py-2.5 btn-primary-grad text-white text-sm font-black rounded-2xl shadow-blue-glow">
              <Plus size={15} strokeWidth={2.5} /> Add Agent
            </motion.button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-3xl">
            <DialogHeader><DialogTitle className="font-black">Add New Agent</DialogTitle></DialogHeader>
            <div className="space-y-3 mt-3">
              {[['name', 'Full Name'], ['email', 'Email'], ['phone', 'Phone'], ['specialty', 'Specialty (e.g. Luxury Villas)']].map(([k, p]) => (
                <Input key={k} placeholder={p} value={form[k]} onChange={e => setForm({...form, [k]: e.target.value})} className="rounded-2xl h-11 font-semibold" />
              ))}
              <motion.button whileTap={{ scale: 0.97 }} onClick={handleCreate}
                className="w-full py-3 btn-primary-grad text-white text-sm font-black rounded-2xl shadow-blue-glow">
                Create Agent
              </motion.button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-7 h-7 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : agents.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-3xl btn-primary-grad flex items-center justify-center mx-auto mb-4 shadow-blue-glow animate-float">
            <User size={24} className="text-white" />
          </div>
          <h3 className="text-lg font-black text-foreground mb-2">No Agents Yet</h3>
          <p className="text-sm text-muted-foreground">Add your first agent to start tracking performance.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {agents.map((agent, i) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -4, boxShadow: '0 16px 48px rgba(41,171,226,0.12)' }}
              className="bg-card rounded-3xl p-5 border border-border shadow-card-light"
            >
              {/* Agent Header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow">
                  <span className="text-lg font-black text-white">{agent.name?.charAt(0)}</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-black text-foreground">{agent.name}</h4>
                  <p className="text-[11px] text-muted-foreground font-medium">{agent.specialty || 'General Broker'}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                  agent.status === 'active'
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {agent.status || 'active'}
                </span>
              </div>

              {/* Score bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-semibold">
                    <Star size={11} className="text-amber-400" /> Performance Score
                  </div>
                  <span className="text-sm font-black text-foreground">{agent.performance_score || 0}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${agent.performance_score || 0}%` }}
                    transition={{ duration: 1, delay: i * 0.07 + 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full btn-primary-grad"
                  />
                </div>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label: 'Deals', value: agent.deals_closed || 0, icon: Target, color: 'text-emerald-500' },
                  { label: 'Pipeline', value: `${((agent.pipeline_value || 0) / 1000000).toFixed(1)}M`, icon: TrendingUp, color: 'text-blue-500' },
                  { label: 'Commission', value: `${((agent.commission_generated || 0) / 1000).toFixed(0)}K`, icon: Wallet, color: 'text-amber-500' },
                ].map(stat => (
                  <div key={stat.label} className="bg-muted/50 rounded-2xl p-2.5 text-center">
                    <stat.icon size={14} className={`${stat.color} mx-auto mb-1`} />
                    <p className="text-[11px] font-black text-foreground">{stat.value}</p>
                    <p className="text-[9px] text-muted-foreground font-semibold mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}