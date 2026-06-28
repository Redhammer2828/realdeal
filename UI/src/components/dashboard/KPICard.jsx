import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import StatPill from '@/components/ui/StatPill';

export default function KPICard({ title, value, prefix = '', suffix = '', trend, trendLabel, icon: Icon, index = 0, gradient = false }) {
  const [display, setDisplay] = useState(0);
  const numVal = typeof value === 'number' ? value : parseFloat(value) || 0;

  useEffect(() => {
    let step = 0;
    const steps = 45;
    const inc = numVal / steps;
    const t = setInterval(() => {
      step++;
      setDisplay(prev => Math.min(prev + inc, numVal));
      if (step >= steps) clearInterval(t);
    }, 1100 / steps);
    return () => clearInterval(t);
  }, [numVal]);

  const fmt = (v) => {
    const n = Math.round(v);
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'K';
    return n.toLocaleString();
  };

  if (gradient) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -4, boxShadow: '0 16px 40px rgba(41,171,226,0.35)' }}
        className="relative overflow-hidden rounded-3xl p-5 btn-primary-grad shadow-blue-glow cursor-default"
      >
        <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/8 blur-xl" />
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-3">
            <div className="p-2.5 rounded-2xl bg-white/20">
              <Icon size={18} className="text-white" strokeWidth={2.2} />
            </div>
            {trend !== undefined && <StatPill value={`${trend > 0 ? '+' : ''}${trend}%`} positive={trend > 0} />}
          </div>
          <p className="text-white/70 text-[12px] font-semibold mb-0.5">{title}</p>
          <p className="text-2xl font-black text-white tracking-tight">
            {prefix}{fmt(display)}{suffix}
          </p>
          {trendLabel && <p className="text-white/50 text-[10px] mt-0.5">{trendLabel}</p>}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.08)' }}
      className="bg-card rounded-3xl p-5 border border-border shadow-card-light cursor-default transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="p-2.5 rounded-2xl bg-primary/10">
          <Icon size={18} className="text-primary" strokeWidth={2.2} />
        </div>
        {trend !== undefined && <StatPill value={`${trend > 0 ? '+' : ''}${trend}%`} positive={trend > 0} />}
      </div>
      <p className="text-muted-foreground text-[12px] font-semibold mb-0.5">{title}</p>
      <p className="text-2xl font-black text-foreground tracking-tight">
        {prefix}{fmt(display)}{suffix}
      </p>
      {trendLabel && <p className="text-muted-foreground text-[10px] mt-0.5">{trendLabel}</p>}
    </motion.div>
  );
}