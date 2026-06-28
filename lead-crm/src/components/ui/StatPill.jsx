import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatPill({ value, positive = true }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full
      ${positive ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
        : 'bg-red-100 text-red-500 dark:bg-red-900/30 dark:text-red-400'}`}
    >
      {positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {value}
    </span>
  );
}