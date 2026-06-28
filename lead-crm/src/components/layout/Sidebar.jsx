import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Search, Building2,
  CalendarClock, Settings, Zap, X, Radio, Brain
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'AI Lead Finder', icon: Search, path: '/lead-finder' },
  { label: 'AI Strategy', icon: Brain, path: '/strategy' },
  { label: 'Pipeline', icon: Building2, path: '/leads' },
  { label: 'Follow Ups', icon: CalendarClock, path: '/follow-ups' },
  { label: 'Channel Report', icon: Radio, path: '/channel-report' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

export default function Sidebar({ isOpen, onToggle }) {
  const location = useLocation();

  return (
    <>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      <aside className={`fixed top-0 left-0 h-screen w-[270px] z-50 flex flex-col transition-transform duration-300 ease-out border-r border-border
        bg-card
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="px-6 pt-7 pb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow">
              <Zap size={19} className="text-white" strokeWidth={2.5} />
            </div>
            <div>
              <span className="text-base font-black tracking-tight text-foreground">
                real<span className="text-primary">lead</span>eal
              </span>
              <p className="text-[10px] text-muted-foreground font-medium -mt-0.5">AI CRM Platform</p>
            </div>
          </div>
          <button onClick={onToggle} className="lg:hidden p-1.5 rounded-lg hover:bg-muted transition-colors">
            <X size={16} className="text-muted-foreground" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-2 space-y-0.5 overflow-y-auto">
          <p className="px-3 mb-2 mt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground/50">
            Navigation
          </p>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => window.innerWidth < 1024 && onToggle?.()}
              >
                <motion.div
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.97 }}
                  className={`relative flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200 group
                    ${isActive
                      ? 'btn-primary-grad text-white shadow-blue-glow'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute inset-0 rounded-2xl btn-primary-grad"
                      style={{ zIndex: -1 }}
                    />
                  )}
                  <item.icon size={17} strokeWidth={isActive ? 2.5 : 2} />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/80" />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* AI Widget */}
        <div className="px-4 pb-6 pt-2">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="relative overflow-hidden rounded-3xl p-5 btn-primary-grad"
          >
            <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-white/10 blur-xl" />
            <div className="absolute -bottom-3 -left-3 w-16 h-16 rounded-full bg-white/8 blur-lg" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center">
                  <Zap size={12} className="text-white" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">AI Pulse</span>
              </div>
              <p className="text-white font-extrabold text-sm leading-snug mb-0.5">237 Hot Buyers</p>
              <p className="text-white/60 text-[11px] mb-4">Detected today in UAE</p>
              <Link to="/lead-finder">
                <button className="w-full py-2 bg-white/20 hover:bg-white/30 text-white text-xs font-bold rounded-xl transition-colors">
                  Generate Leads →
                </button>
              </Link>
            </div>
          </motion.div>
        </div>
      </aside>
    </>
  );
}