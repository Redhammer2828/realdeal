import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import {
  MessageSquare, Globe, Phone, Megaphone, Bot, Mail,
  Users, TrendingUp, Target, Zap, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { db } from '@/lib/db';

const CHANNELS = [
  { key: 'chatbot',          label: 'Chatbot',           icon: Bot,          color: '#29ABE2', bg: 'bg-blue-100 dark:bg-blue-900/30',   text: 'text-blue-600 dark:text-blue-400' },
  { key: 'web_form',         label: 'Web Form',          icon: Globe,        color: '#8B5CF6', bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
  { key: 'phone',            label: 'Phone / Call',      icon: Phone,        color: '#10B981', bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400' },
  { key: 'social_media',     label: 'Social Media',      icon: Megaphone,    color: '#F59E0B', bg: 'bg-amber-100 dark:bg-amber-900/30',  text: 'text-amber-600 dark:text-amber-400' },
  { key: 'email_campaign',   label: 'Email Campaign',    icon: Mail,         color: '#EF4444', bg: 'bg-red-100 dark:bg-red-900/30',     text: 'text-red-600 dark:text-red-400' },
  { key: 'referral',         label: 'Referral',          icon: Users,        color: '#06B6D4', bg: 'bg-cyan-100 dark:bg-cyan-900/30',   text: 'text-cyan-600 dark:text-cyan-400' },
  { key: 'AI Lead Finder',   label: 'AI Lead Finder',    icon: Zap,          color: '#1277b0', bg: 'bg-sky-100 dark:bg-sky-900/30',     text: 'text-sky-600 dark:text-sky-400' },
  { key: 'manual',           label: 'Manual Entry',      icon: MessageSquare,color: '#6B7280', bg: 'bg-gray-100 dark:bg-gray-900/30',   text: 'text-gray-600 dark:text-gray-400' },
];

const STATUS_ORDER = ['new', 'contacted', 'qualified', 'negotiation', 'closed_won', 'closed_lost'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-2xl px-4 py-3 shadow-lg text-sm">
      <p className="font-black text-foreground mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function ChannelReport() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.entities.Lead.list('-created_date')
      .then(setLeads)
      .catch(() => setLeads([]))
      .finally(() => setLoading(false));
  }, []);

  // Seed demo data if empty so the report looks meaningful
  const hasData = leads.length > 0;

  const demoLeads = [
    { source: 'chatbot', status: 'qualified', match_score: 88 },
    { source: 'chatbot', status: 'closed_won', match_score: 92 },
    { source: 'chatbot', status: 'new', match_score: 75 },
    { source: 'chatbot', status: 'contacted', match_score: 80 },
    { source: 'web_form', status: 'qualified', match_score: 85 },
    { source: 'web_form', status: 'new', match_score: 70 },
    { source: 'web_form', status: 'closed_won', match_score: 94 },
    { source: 'web_form', status: 'negotiation', match_score: 88 },
    { source: 'web_form', status: 'contacted', match_score: 77 },
    { source: 'phone', status: 'closed_won', match_score: 96 },
    { source: 'phone', status: 'negotiation', match_score: 91 },
    { source: 'phone', status: 'qualified', match_score: 87 },
    { source: 'social_media', status: 'new', match_score: 72 },
    { source: 'social_media', status: 'new', match_score: 68 },
    { source: 'social_media', status: 'contacted', match_score: 74 },
    { source: 'social_media', status: 'qualified', match_score: 82 },
    { source: 'social_media', status: 'closed_lost', match_score: 65 },
    { source: 'email_campaign', status: 'new', match_score: 71 },
    { source: 'email_campaign', status: 'contacted', match_score: 78 },
    { source: 'email_campaign', status: 'closed_lost', match_score: 63 },
    { source: 'referral', status: 'closed_won', match_score: 98 },
    { source: 'referral', status: 'negotiation', match_score: 93 },
    { source: 'AI Lead Finder', status: 'new', match_score: 86 },
    { source: 'AI Lead Finder', status: 'contacted', match_score: 89 },
    { source: 'manual', status: 'new', match_score: 70 },
  ];

  const data = hasData ? leads : demoLeads;

  // Per-channel stats
  const channelStats = CHANNELS.map(ch => {
    const chLeads = data.filter(l => (l.source || 'manual') === ch.key);
    const won = chLeads.filter(l => l.status === 'closed_won').length;
    const convRate = chLeads.length ? Math.round((won / chLeads.length) * 100) : 0;
    const avgScore = chLeads.length
      ? Math.round(chLeads.reduce((s, l) => s + (l.match_score || 0), 0) / chLeads.length)
      : 0;
    return { ...ch, total: chLeads.length, won, convRate, avgScore };
  }).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const totalLeads = data.length;
  const totalWon = data.filter(l => l.status === 'closed_won').length;
  const overallConv = totalLeads ? Math.round((totalWon / totalLeads) * 100) : 0;
  const avgScore = totalLeads
    ? Math.round(data.reduce((s, l) => s + (l.match_score || 0), 0) / totalLeads)
    : 0;

  // Bar chart data
  const barData = channelStats.map(c => ({
    name: c.label.split(' ')[0],
    Leads: c.total,
    Won: c.won,
  }));

  // Pie chart data
  const pieData = channelStats.map(c => ({ name: c.label, value: c.total, color: c.color }));

  // Status breakdown per channel
  const statusBar = channelStats.map(c => {
    const chLeads = data.filter(l => (l.source || 'manual') === c.key);
    const entry = { name: c.label.split(' ')[0] };
    STATUS_ORDER.forEach(s => { entry[s] = chLeads.filter(l => l.status === s).length; });
    return entry;
  });

  const STATUS_COLORS = {
    new: '#29ABE2', contacted: '#8B5CF6', qualified: '#F59E0B',
    negotiation: '#06B6D4', closed_won: '#10B981', closed_lost: '#EF4444',
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Channel Report</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Lead performance across all acquisition channels</p>
          </div>
          {!hasData && (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-2xl">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Showing demo data — add real leads to see live stats</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Leads', value: totalLeads, icon: Users, trend: '+12%', up: true },
          { label: 'Closed Won', value: totalWon, icon: Target, trend: '+8%', up: true },
          { label: 'Conv. Rate', value: `${overallConv}%`, icon: TrendingUp, trend: '-2%', up: false },
          { label: 'Avg. Score', value: `${avgScore}%`, icon: Zap, trend: '+5%', up: true },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="bg-card border border-border rounded-3xl p-5 shadow-card-light"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow">
                <kpi.icon size={16} className="text-white" />
              </div>
              <span className={`flex items-center gap-0.5 text-[11px] font-bold ${kpi.up ? 'text-emerald-600' : 'text-red-500'}`}>
                {kpi.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{kpi.trend}
              </span>
            </div>
            <p className="text-2xl font-black text-foreground">{kpi.value}</p>
            <p className="text-[11px] text-muted-foreground font-semibold mt-0.5">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="lg:col-span-2 bg-card border border-border rounded-3xl p-6 shadow-card-light"
        >
          <h3 className="text-sm font-black text-foreground mb-4">Leads vs Won by Channel</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontWeight: 700 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Leads" fill="#29ABE2" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Won" fill="#10B981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-3xl p-6 shadow-card-light"
        >
          <h3 className="text-sm font-black text-foreground mb-4">Volume by Channel</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {pieData.slice(0, 4).map((d, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                  <span className="text-[11px] text-muted-foreground font-semibold truncate max-w-[100px]">{d.name}</span>
                </div>
                <span className="text-[11px] font-black text-foreground">{d.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Status breakdown stacked bar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="bg-card border border-border rounded-3xl p-6 shadow-card-light"
      >
        <h3 className="text-sm font-black text-foreground mb-1">Pipeline Status by Channel</h3>
        <p className="text-[11px] text-muted-foreground mb-4">How each channel moves through the funnel</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={statusBar} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontWeight: 700 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', fontWeight: 700 }} />
            {STATUS_ORDER.map(s => (
              <Bar key={s} dataKey={s} stackId="a" fill={STATUS_COLORS[s]}
                name={s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                radius={s === 'closed_lost' ? [4, 4, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Channel Table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="bg-card border border-border rounded-3xl shadow-card-light overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-border">
          <h3 className="text-sm font-black text-foreground">Channel Performance Table</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {['Channel', 'Total Leads', 'Won', 'Conv. Rate', 'Avg. Score', 'Quality'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-[10px] font-black uppercase tracking-wider text-muted-foreground">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {channelStats.map((ch, i) => (
                <motion.tr
                  key={ch.key}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.05 }}
                  className="border-b border-border/50 hover:bg-muted/40 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl ${ch.bg} flex items-center justify-center flex-shrink-0`}>
                        <ch.icon size={14} className={ch.text} />
                      </div>
                      <span className="text-sm font-bold text-foreground">{ch.label}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-black text-foreground">{ch.total}</td>
                  <td className="px-6 py-4 text-sm font-bold text-emerald-600">{ch.won}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full max-w-[60px]">
                        <div className="h-full rounded-full btn-primary-grad" style={{ width: `${ch.convRate}%` }} />
                      </div>
                      <span className="text-sm font-black text-foreground">{ch.convRate}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-black ${ch.avgScore >= 85 ? 'text-emerald-600' : ch.avgScore >= 70 ? 'text-amber-500' : 'text-muted-foreground'}`}>
                      {ch.avgScore || '—'}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border
                      ${ch.convRate >= 30 ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 border-emerald-200 dark:border-emerald-700'
                        : ch.convRate >= 15 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 border-amber-200 dark:border-amber-700'
                        : 'bg-muted text-muted-foreground border-border'}`}>
                      {ch.convRate >= 30 ? 'High' : ch.convRate >= 15 ? 'Medium' : 'Low'}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
