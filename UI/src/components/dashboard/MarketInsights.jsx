import React from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';

const data = [
  { month: 'Jul', dubai: 320, abuDhabi: 180, sharjah: 90 },
  { month: 'Aug', dubai: 380, abuDhabi: 210, sharjah: 110 },
  { month: 'Sep', dubai: 350, abuDhabi: 230, sharjah: 95 },
  { month: 'Oct', dubai: 420, abuDhabi: 260, sharjah: 130 },
  { month: 'Nov', dubai: 480, abuDhabi: 290, sharjah: 150 },
  { month: 'Dec', dubai: 520, abuDhabi: 310, sharjah: 160 },
  { month: 'Jan', dubai: 560, abuDhabi: 340, sharjah: 180 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-card border border-border rounded-2xl p-3 shadow-card-light">
      <p className="text-xs font-bold text-foreground mb-1.5">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-muted-foreground">{entry.name}:</span>
          <span className="font-bold">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function MarketInsights() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-card rounded-3xl p-6 border border-border shadow-card-light h-full"
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-black text-foreground">Market Insights</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">UAE property demand</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 px-3 py-1 rounded-full">
          <TrendingUp size={12} /> +18.4%
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4">
        {[{ label: 'Dubai', color: '#29ABE2' }, { label: 'Abu Dhabi', color: '#1277B0' }, { label: 'Sharjah', color: '#10B981' }].map(item => (
          <div key={item.label} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
            {item.label}
          </div>
        ))}
      </div>

      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="gradDubai" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#29ABE2" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#29ABE2" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradAD" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1277B0" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#1277B0" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="dubai" name="Dubai" stroke="#29ABE2" strokeWidth={2.5} fill="url(#gradDubai)" />
            <Area type="monotone" dataKey="abuDhabi" name="Abu Dhabi" stroke="#1277B0" strokeWidth={2} fill="url(#gradAD)" />
            <Area type="monotone" dataKey="sharjah" name="Sharjah" stroke="#10B981" strokeWidth={1.5} fill="transparent" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}