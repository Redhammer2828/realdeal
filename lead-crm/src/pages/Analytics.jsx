import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line
} from 'recharts';
import { TrendingUp, Award, Zap, Wallet } from 'lucide-react';
import StatPill from '@/components/ui/StatPill';

const funnelData = [
  { stage: 'Leads', value: 2847 },
  { stage: 'Contacted', value: 2100 },
  { stage: 'Qualified', value: 1200 },
  { stage: 'Negotiation', value: 580 },
  { stage: 'Closed', value: 245 },
];

const revenueData = [
  { month: 'Jul', revenue: 320000, target: 400000 },
  { month: 'Aug', revenue: 480000, target: 400000 },
  { month: 'Sep', revenue: 520000, target: 450000 },
  { month: 'Oct', revenue: 390000, target: 450000 },
  { month: 'Nov', revenue: 610000, target: 500000 },
  { month: 'Dec', revenue: 780000, target: 500000 },
  { month: 'Jan', revenue: 850000, target: 600000 },
];

const regionalData = [
  { name: 'Dubai', value: 58 },
  { name: 'Abu Dhabi', value: 22 },
  { name: 'Sharjah', value: 12 },
  { name: 'Other', value: 8 },
];
const pieColors = ['#29ABE2', '#1277B0', '#10B981', '#F59E0B'];

const demandData = [
  { type: 'Villas', demand: 340 },
  { type: 'Apts', demand: 520 },
  { type: 'Penthouse', demand: 180 },
  { type: 'Townhouse', demand: 290 },
  { type: 'Commercial', demand: 150 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-card border border-border rounded-2xl p-3 shadow-card-light text-xs">
      <p className="font-black text-foreground mb-1.5">{label}</p>
      {payload.map((e, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: e.color }} />
          <span className="text-muted-foreground capitalize">{e.name}:</span>
          <span className="font-bold">{typeof e.value === 'number' ? e.value.toLocaleString() : e.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function Analytics() {
  const topStats = [
    { label: 'Conversion Rate', value: '8.6%', change: '+2.1%', icon: TrendingUp, pos: true },
    { label: 'Avg Deal Size', value: 'AED 3.2M', change: '+15%', icon: Award, pos: true },
    { label: 'Commission YTD', value: 'AED 2.4M', change: '+42%', icon: Wallet, pos: true },
    { label: 'Response Time', value: '2.3 hrs', change: '-18%', icon: Zap, pos: true },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Investor-grade performance intelligence</p>
      </motion.div>

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {topStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            whileHover={{ y: -3 }}
            className="bg-card rounded-3xl p-4 border border-border shadow-card-light"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-2xl bg-primary/10">
                <stat.icon size={16} className="text-primary" />
              </div>
              <StatPill value={stat.change} positive={stat.pos} />
            </div>
            <p className="text-[11px] text-muted-foreground font-semibold mb-0.5">{stat.label}</p>
            <p className="text-lg font-black text-foreground">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Funnel */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-card rounded-3xl p-6 border border-border shadow-card-light">
          <h3 className="text-sm font-black text-foreground mb-0.5">Conversion Funnel</h3>
          <p className="text-[11px] text-muted-foreground mb-5">Pipeline stage breakdown</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ top: 0, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="stage" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} width={80} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#29ABE2" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Revenue */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-card rounded-3xl p-6 border border-border shadow-card-light">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-black text-foreground">Commission Revenue</h3>
              <p className="text-[11px] text-muted-foreground">Monthly vs target</p>
            </div>
            <StatPill value="+42%" positive />
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#29ABE2" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#29ABE2" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#29ABE2" strokeWidth={2.5} fill="url(#gradRev)" />
                <Line type="monotone" dataKey="target" name="Target" stroke="hsl(var(--border))" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Regional */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-card rounded-3xl p-6 border border-border shadow-card-light">
          <h3 className="text-sm font-black text-foreground mb-0.5">Regional Activity</h3>
          <p className="text-[11px] text-muted-foreground mb-4">Lead distribution by emirate</p>
          <div className="flex items-center gap-4">
            <div className="h-48 w-48 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={regionalData} cx="50%" cy="50%" innerRadius={44} outerRadius={74} paddingAngle={3} dataKey="value">
                    {regionalData.map((_, i) => <Cell key={i} fill={pieColors[i]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-2.5">
              {regionalData.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pieColors[i] }} />
                    <span className="text-sm font-semibold text-foreground">{item.name}</span>
                  </div>
                  <span className="text-sm font-black text-foreground">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Property Demand */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-card rounded-3xl p-6 border border-border shadow-card-light">
          <h3 className="text-sm font-black text-foreground mb-0.5">Property Demand</h3>
          <p className="text-[11px] text-muted-foreground mb-5">Active searches by type</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={demandData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="type" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="demand" name="Demand" fill="#29ABE2" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}