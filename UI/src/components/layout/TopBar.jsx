const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Bell, Sun, Moon, Menu, Plus, ChevronDown } from 'lucide-react';

import { useTheme } from '@/lib/ThemeContext';

export default function TopBar({ onMenuToggle }) {
  const [user, setUser] = useState(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
  }, []);

  return (
    <div className="flex items-center gap-3 px-6 py-4">
      {/* Mobile menu */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2.5 rounded-2xl bg-card border border-border shadow-card-light"
      >
        <Menu size={18} className="text-foreground" />
      </button>

      {/* Search bar */}
      <motion.div
        whileFocus={{ scale: 1.01 }}
        className="flex-1 flex items-center gap-2.5 bg-card border border-border rounded-2xl px-4 h-11 shadow-card-light max-w-sm"
      >
        <Search size={15} className="text-muted-foreground flex-shrink-0" />
        <input
          type="text"
          placeholder="Search leads, agents..."
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50 text-foreground"
        />
        <kbd className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded-lg bg-muted font-mono text-muted-foreground border border-border">⌘K</kbd>
      </motion.div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Dark mode toggle */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={toggleTheme}
          className={`relative p-2.5 rounded-2xl border transition-all duration-300 shadow-card-light
            ${theme === 'dark'
              ? 'bg-primary/10 border-primary/30 text-primary'
              : 'bg-card border-border text-muted-foreground hover:text-foreground'
            }`}
        >
          <AnimatedThemeIcon theme={theme} />
        </motion.button>

        {/* Notifications */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          className="relative p-2.5 rounded-2xl bg-card border border-border shadow-card-light"
        >
          <Bell size={17} className="text-muted-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-card animate-pulse-ring" />
        </motion.button>

        {/* Add Lead */}
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: '0 8px 32px rgba(41,171,226,0.4)' }}
          whileTap={{ scale: 0.95 }}
          className="hidden sm:flex items-center gap-2 px-4 py-2.5 btn-primary-grad text-white text-sm font-bold rounded-2xl shadow-blue-glow"
        >
          <Plus size={15} strokeWidth={2.5} />
          <span>New Lead</span>
        </motion.button>

        {/* Profile */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-border ml-1">
          <div className="hidden md:block text-right">
            <p className="text-[13px] font-bold text-foreground leading-tight">{user?.full_name?.split(' ')[0] || 'User'}</p>
            <p className="text-[10px] text-muted-foreground">Admin</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            className="w-9 h-9 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow"
          >
            <span className="text-white text-sm font-black">{user?.full_name?.charAt(0) || 'U'}</span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function AnimatedThemeIcon({ theme }) {
  return (
    <motion.div
      key={theme}
      initial={{ rotate: -30, opacity: 0 }}
      animate={{ rotate: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
    </motion.div>
  );
}