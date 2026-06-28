import { db } from '@/lib/db'
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Bell, Shield, LogOut, Moon, Sun, Palette, Key, Save, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '@/lib/ThemeContext';
import { useToast } from '@/components/ui/use-toast';

const LS_KEYS = {
  apify: 'realeadeal_apify_token',
  google: 'realeadeal_google_places_key',
};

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

function ApiKeyField({ label, description, storageKey, placeholder, docsUrl }) {
  const [value, setValue] = useState('');
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setValue(localStorage.getItem(storageKey) || '');
  }, [storageKey]);

  const handleSave = () => {
    if (!value.trim()) {
      localStorage.removeItem(storageKey);
      toast({ title: `${label} cleared` });
    } else {
      localStorage.setItem(storageKey, value.trim());
      toast({ title: `✓ ${label} saved`, description: 'Restart app for changes to take effect.' });
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const isSet = !!localStorage.getItem(storageKey);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-[11px] font-black uppercase tracking-wider text-muted-foreground block">{label}</label>
          <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>
        </div>
        {isSet
          ? <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full"><CheckCircle2 size={10} /> Connected</span>
          : <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full"><AlertCircle size={10} /> Not set</span>
        }
      </div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type={show ? 'text' : 'password'}
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder={placeholder}
            className="w-full h-11 px-3 pr-10 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/60 text-foreground placeholder:text-muted-foreground/50 font-mono"
          />
          <button onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={handleSave}
          className={`h-11 px-4 rounded-2xl text-sm font-black transition-all flex items-center gap-1.5 ${saved ? 'bg-emerald-500 text-white' : 'btn-primary-grad text-white shadow-blue-glow'}`}
        >
          {saved ? <><CheckCircle2 size={14} /> Saved</> : <><Save size={14} /> Save</>}
        </motion.button>
      </div>
      {docsUrl && (
        <p className="text-[10px] text-muted-foreground">
          Get key: <a href={docsUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">{docsUrl}</a>
        </p>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const [user, setUser] = useState(null);
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();

  useEffect(() => {
    db.auth.me().then(setUser).catch(() => {});
  }, []);

  const notifications = ['New lead alerts', 'Follow-up reminders', 'Deal status updates', 'Weekly performance reports', 'Market insights digest'];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account, API keys and preferences</p>
      </motion.div>

      {/* Profile */}
      <SettingSection icon={User} title="Profile" index={0}>
        <div className="flex items-center gap-4 mb-5 p-4 bg-muted/40 rounded-2xl">
          <div className="w-12 h-12 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow flex-shrink-0">
            <span className="text-lg font-black text-white">{user?.full_name?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'A'}</span>
          </div>
          <div>
            <p className="text-sm font-black text-foreground">{user?.full_name || user?.email || 'Loading...'}</p>
            <p className="text-[11px] text-muted-foreground">{user?.email || ''}</p>
            <span className="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">{user?.role || 'admin'}</span>
          </div>
        </div>
        <div className="grid gap-3">
          <div>
            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block mb-1.5">Email Address</label>
            <Input value={user?.email || ''} readOnly className="rounded-2xl h-11 bg-muted/30 font-semibold" />
          </div>
        </div>
      </SettingSection>

      {/* API Keys */}
      <SettingSection icon={Key} title="API Integrations" index={1}>
        <div className="space-y-6">
          <ApiKeyField
            label="Google Places API Key"
            description="Powers real UAE business scraping in AI Lead Finder → Google Maps mode"
            storageKey={LS_KEYS.google}
            placeholder="AIzaSy..."
            docsUrl="https://console.cloud.google.com/apis/credentials"
          />
          <div className="h-px bg-border" />
          <ApiKeyField
            label="Apify API Token"
            description="Alternative scraper for Google Maps data via Apify actors"
            storageKey={LS_KEYS.apify}
            placeholder="apify_api_..."
            docsUrl="https://console.apify.com/account/integrations"
          />
        </div>
      </SettingSection>

      {/* Appearance */}
      <SettingSection icon={Palette} title="Appearance" index={2}>
        <div className="flex items-center justify-between p-3 rounded-2xl hover:bg-muted/40 transition-colors">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Moon size={18} className="text-primary" /> : <Sun size={18} className="text-amber-500" />}
            <div>
              <p className="text-[13px] font-bold text-foreground">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
              <p className="text-[11px] text-muted-foreground">{theme === 'dark' ? 'Night-friendly dark interface' : 'Clean light interface'}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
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

      {/* Notifications */}
      <SettingSection icon={Bell} title="Notifications" index={3}>
        <div className="space-y-3">
          {notifications.map((item, i) => (
            <div key={item} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
              <span className="text-[13px] font-semibold text-foreground">{item}</span>
              <Switch defaultChecked={i < 3} />
            </div>
          ))}
        </div>
      </SettingSection>

      {/* Account */}
      <SettingSection icon={Shield} title="Account" index={4}>
        <p className="text-xs text-muted-foreground mb-4">Manage your account security and session.</p>
        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          onClick={() => db.auth.logout('/login')}
          className="flex items-center gap-2.5 px-5 py-3 text-sm font-black text-red-500 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <LogOut size={16} /> Sign Out
        </motion.button>
      </SettingSection>
    </div>
  );
}
