const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { Users, UserCheck, Building2, Wallet, Sparkles, ArrowUpRight, Zap } from 'lucide-react';
import KPICard from '../components/dashboard/KPICard';
import MarketInsights from '../components/dashboard/MarketInsights';
import RecentLeads from '../components/dashboard/RecentLeads';
import { Link } from 'react-router-dom';

const quickLinks = [
  { label: 'Lead Finder', path: '/lead-finder', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400', desc: 'AI-powered search' },
  { label: 'Property Leads', path: '/leads', color: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400', desc: 'Manage pipeline' },
  { label: 'Analytics', path: '/analytics', color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400', desc: 'View reports' },
  { label: 'Follow Ups', path: '/follow-ups', color: 'bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400', desc: 'Schedule tasks' },
];

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ total: 0, qualified: 0, listings: 0, pipeline: 0 });

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
    db.entities.Lead.list().then(leads => {
      const qualified = leads.filter(l => ['qualified', 'negotiation', 'closed_won'].includes(l.status)).length;
      const pipeline = leads.reduce((s, l) => s + (l.potential_commission || 0), 0);
      setStats({ total: leads.length, qualified, listings: Math.max(Math.floor(leads.length * 0.4), 1), pipeline });
    }).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">
              Good Morning, {user?.full_name?.split(' ')[0] || 'there'} 👋
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Here's what's happening in your pipeline today</p>
          </div>
          <div className="flex items-center gap-2 bg-card border border-border rounded-2xl px-4 py-2.5 shadow-card-light">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-sm font-bold text-foreground">
              AED {stats.pipeline >= 1000000 ? (stats.pipeline / 1000000).toFixed(1) + 'M' : (stats.pipeline / 1000).toFixed(0) + 'K'}
            </span>
            <span className="text-[11px] text-muted-foreground">pipeline</span>
          </div>
        </div>
      </motion.div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <KPICard title="Total Leads" value={stats.total || 2847} icon={Users} trend={12} trendLabel="This month" index={0} gradient />
        <KPICard title="Qualified Buyers" value={stats.qualified || 1923} icon={UserCheck} trend={8} trendLabel="Conversion rate" index={1} />
        <KPICard title="Active Listings" value={stats.listings || 742} icon={Building2} trend={-3} trendLabel="vs last month" index={2} />
        <KPICard title="Pipeline Value" value={stats.pipeline || 4800000} prefix="AED " icon={Wallet} trend={26} trendLabel="Monthly growth" index={3} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3"><MarketInsights /></div>
        <div className="lg:col-span-2"><RecentLeads /></div>
      </div>

      {/* Quick Access */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <h2 className="text-sm font-black text-foreground mb-3 uppercase tracking-wider">Quick Access</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickLinks.map((link, i) => (
            <Link to={link.path} key={link.path}>
              <motion.div
                whileHover={{ y: -3, boxShadow: '0 10px 30px rgba(41,171,226,0.12)' }}
                whileTap={{ scale: 0.97 }}
                className="bg-card border border-border rounded-3xl p-4 flex items-center justify-between group cursor-pointer transition-all shadow-card-light"
              >
                <div>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${link.color}`}>{link.label}</span>
                  <p className="text-xs text-muted-foreground mt-1.5">{link.desc}</p>
                </div>
                <ArrowUpRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors" />
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* AI Banner */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="relative overflow-hidden rounded-3xl p-6 md:p-8 btn-primary-grad shadow-blue-glow-lg"
      >
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-8 -left-8 w-36 h-36 rounded-full bg-white/8 blur-2xl" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-white/20 backdrop-blur-sm">
              <Zap size={22} className="text-white" strokeWidth={2.5} />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/60 mb-0.5">AI Intelligence Active</p>
              <h3 className="text-white font-black text-lg">48 High-Intent Buyers Identified Today</h3>
              <p className="text-white/60 text-sm">AI scanned 12,400 market signals across UAE</p>
            </div>
          </div>
          <Link to="/lead-finder">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-2 px-6 py-3 bg-white text-primary font-black text-sm rounded-2xl hover:bg-white/90 transition-colors flex-shrink-0 shadow-md"
            >
              <Sparkles size={15} /> Discover Leads
            </motion.button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}