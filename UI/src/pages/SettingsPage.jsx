const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

import { User, Bell, Shield, LogOut, Moon, Sun, Palette } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '@/lib/ThemeContext';

const SettingSection = ({ icon: Icon, title, children, index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.08 }}
    className="bg-card rounded-3xl p-6 border border-border shadow-card-light"
  >
    <div className="flex items-center gap-3 mb-5">
      <div className="p-2.5 rounded-2xl bg-primary/10">
        <Icon size={17} className="text-primary" />
      </div>
      <h3 className="text-sm font-black text-foreground">{title}</h3>
    </div>
    {children}
  </motion.div>
);

export default function SettingsPage() {
  const [user, setUser] = useState(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
  }, []);

  const handleLogout = () => db.auth.logout('/login');

  const notifications = ['New lead alerts', 'Follow-up reminders', 'Deal status updates', 'Weekly performance reports', 'Market insights digest'];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account and preferences</p>
      </motion.div>

      <SettingSection icon={User} title="Profile" index={0}>
        <div className="flex items-center gap-4 mb-5 p-4 bg-muted/40 rounded-2xl">
          <div className="w-12 h-12 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow flex-shrink-0">
            <span className="text-lg font-black text-white">{user?.full_name?.charAt(0) || 'U'}</span>
          </div>
          <div>
            <p className="text-sm font-black text-foreground">{user?.full_name || 'Loading...'}</p>
            <p className="text-[11px] text-muted-foreground">{user?.email || ''}</p>
            <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">{user?.role || 'admin'}</span>
          </div>
        </div>
        <div className="grid gap-3">
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block mb-1.5">Full Name</label>
            <Input value={user?.full_name || ''} readOnly className="rounded-2xl h-11 bg-muted/30 font-semibold" />
          </div>
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block mb-1.5">Email Address</label>
            <Input value={user?.email || ''} readOnly className="rounded-2xl h-11 bg-muted/30 font-semibold" />
          </div>
        </div>
      </SettingSection>

      <SettingSection icon={Palette} title="Appearance" index={1}>
        <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/40 transition-colors">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon size={18} className="text-primary" /> : <Sun size={18} className="text-amber-500" />}
            <div>
              <p className="text-[13px] font-bold text-foreground">
                {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {theme === 'dark' ? 'Night-friendly dark interface' : 'Clean light interface'}
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${theme === 'dark' ? 'btn-primary-grad' : 'bg-muted border border-border'}`}
          >
            <motion.div
              animate={{ x: theme === 'dark' ? 24 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm"
            />
          </motion.button>
        </div>
      </SettingSection>

      <SettingSection icon={Bell} title="Notifications" index={2}>
        <div className="space-y-3">
          {notifications.map((item, i) => (
            <div key={item} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
              <span className="text-[13px] font-semibold text-foreground">{item}</span>
              <Switch defaultChecked={i < 3} />
            </div>
          ))}
        </div>
      </SettingSection>

      <SettingSection icon={Shield} title="Account" index={3}>
        <p className="text-xs text-muted-foreground mb-4">Manage your account security and session.</p>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-5 py-3 text-sm font-black text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <LogOut size={16} /> Sign Out
        </motion.button>
      </SettingSection>
    </div>
  );
}