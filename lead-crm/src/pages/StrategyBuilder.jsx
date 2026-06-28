import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, Brain, Mail, Phone, MessageSquare, Linkedin,
  Instagram, Globe, Target, Clock, ChevronRight, Copy,
  Check, Loader2, Building2, MapPin, Briefcase, Users,
  AlertCircle, TrendingUp, Zap, FileText, Send, ArrowLeft,
  Save, Download, BookMarked, Trash2
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useCompany } from '@/lib/CompanyContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

const NVAPI_KEY = import.meta.env.VITE_NVAPI_API_KEY;

// Fix literal newlines/tabs inside JSON string values that 8B models emit
function repairAndParseJson(raw) {
  try { return JSON.parse(raw); } catch {}
  let out = '';
  let inStr = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (escaped) { out += ch; escaped = false; continue; }
    if (ch === '\\') { out += ch; escaped = true; continue; }
    if (ch === '"') { inStr = !inStr; out += ch; continue; }
    if (inStr) {
      if (ch === '\n') { out += '\\n'; continue; }
      if (ch === '\r') { out += '\\r'; continue; }
      if (ch === '\t') { out += '\\t'; continue; }
    }
    out += ch;
  }
  return JSON.parse(out);
}

async function buildStrategy(inputs, companyName = 'our agency') {
  const prompt = `You are a senior business development strategist for ${companyName}, a digital agency.

Prospect info:
- Business: ${inputs.businessName || 'Unknown'}
- Industry: ${inputs.industry || 'General'}
- Location: ${inputs.location || 'UAE'}
- Service needed: ${inputs.serviceNeeded || 'Digital Marketing'}
- Pain points: ${inputs.painPoints || 'Low online presence'}
- Decision maker: ${inputs.decisionMaker || 'Business Owner'}
- Budget: ${inputs.budget || 'AED 3,000–10,000/month'}

Return ONLY valid JSON (no markdown). IMPORTANT: use \\n for line breaks inside strings, never literal newlines.
{
  "executive_summary": "2-3 sentence overview",
  "pain_analysis": ["pain 1", "pain 2", "pain 3"],
  "value_props": ["prop 1", "prop 2", "prop 3"],
  "outreach_sequence": [
    {"day": 1, "channel": "Email", "action": "send intro email", "goal": "get reply"},
    {"day": 3, "channel": "LinkedIn", "action": "connect with note", "goal": "build rapport"},
    {"day": 5, "channel": "WhatsApp", "action": "short voice note or text", "goal": "warm up"},
    {"day": 7, "channel": "Phone", "action": "discovery call", "goal": "qualify and pitch"},
    {"day": 14, "channel": "Email", "action": "follow up with proposal", "goal": "close"}
  ],
  "email_template": {
    "subject": "subject line",
    "body": "Hi [Name],\\n\\nParagraph 1 about their business.\\n\\nParagraph 2 about the problem.\\n\\nParagraph 3 with ${companyName} solution.\\n\\nCTA line.\\n\\nBest, [Your Name]"
  },
  "whatsapp_script": "Hi [Name], saw your business online — quick question about your website. Mind if I share something useful? Takes 2 mins.",
  "call_script": {
    "opener": "opening line",
    "pitch": "30-second pitch",
    "objection_handling": "response to we already have an agency",
    "close": "closing line to book meeting"
  },
  "linkedin_message": "short connection note under 300 chars",
  "timeline": "estimated deal timeline",
  "success_probability": 75,
  "recommended_package": "specific package recommendation with price"
}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  let res;
  try {
    res = await fetch('/api/nvidia/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${NVAPI_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'meta/llama-3.1-8b-instruct',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5,
        max_tokens: 1800,
      }),
      signal: controller.signal,
    });
  } finally { clearTimeout(timeout); }

  if (!res.ok) throw new Error(`API ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  let text = data.choices?.[0]?.message?.content?.trim() || '';
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error(`No JSON in response: ${text.slice(0, 200)}`);
  return repairAndParseJson(match[0]);
}

const CHANNEL_ICONS = {
  Email: Mail, LinkedIn: Linkedin, WhatsApp: MessageSquare,
  Phone: Phone, Instagram: Instagram, Default: Globe,
};
const CHANNEL_COLORS = {
  Email: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',
  LinkedIn: 'bg-sky-100 dark:bg-sky-900/30 text-sky-600',
  WhatsApp: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600',
  Phone: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600',
  Instagram: 'bg-pink-100 dark:bg-pink-900/30 text-pink-600',
};

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="p-1.5 rounded-lg hover:bg-muted transition-colors flex-shrink-0">
      {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} className="text-muted-foreground" />}
    </button>
  );
}

function ScoreRing({ value }) {
  const color = value >= 70 ? '#10B981' : value >= 50 ? '#F59E0B' : '#EF4444';
  return (
    <div className="relative w-20 h-20 flex-shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--muted)" strokeWidth="3" />
        <circle cx="18" cy="18" r="15.9" fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={`${value} 100`} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-black text-foreground">{value}%</span>
        <span className="text-[9px] text-muted-foreground font-bold">Win</span>
      </div>
    </div>
  );
}

export default function StrategyBuilder() {
  const [inputs, setInputs] = useState({
    businessName: '', industry: '', location: '', serviceNeeded: '',
    painPoints: '', decisionMaker: '', budget: '',
  });
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('sequence');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [savedList, setSavedList] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const printRef = useRef(null);
  const { toast } = useToast();
  const { company } = useCompany();
  const companyName = company?.name || 'our agency';
  const location = useLocation();
  const navigate = useNavigate();

  const fetchSaved = async () => {
    setLoadingSaved(true);
    try {
      const { data, error: err } = await supabase
        .from('strategies')
        .select('id, prospect_name, inputs, result, created_at')
        .order('created_at', { ascending: false })
        .limit(20);
      if (err) throw err;
      setSavedList(data || []);
    } catch (e) {
      toast({ title: 'Could not load saved strategies', description: e.message, variant: 'destructive' });
    }
    setLoadingSaved(false);
  };

  const handleToggleSaved = () => {
    const next = !showSaved;
    setShowSaved(next);
    if (next && savedList.length === 0) fetchSaved();
  };

  const handleLoadSaved = (item) => {
    setInputs(item.inputs);
    setStrategy(item.result);
    setSaved(true);
    setActiveTab('sequence');
    setShowSaved(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSaved = async (id, e) => {
    e.stopPropagation();
    await supabase.from('strategies').delete().eq('id', id);
    setSavedList(prev => prev.filter(s => s.id !== id));
    toast({ title: 'Deleted' });
  };

  const handleSave = async () => {
    if (!strategy) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await supabase.from('strategies').insert({
        user_id: user.id,
        company_id: company?.id || null,
        prospect_name: inputs.businessName,
        inputs,
        result: strategy,
      });
      setSaved(true);
      toast({ title: '✓ Strategy saved', description: `${inputs.businessName} strategy saved.` });
    } catch (e) {
      toast({ title: 'Save failed', description: e.message, variant: 'destructive' });
    }
    setSaving(false);
  };

  const handleExportPDF = () => {
    const el = printRef.current;
    if (!el) return;
    const win = window.open('', '_blank');
    win.document.write(`<!DOCTYPE html><html><head>
      <title>Strategy — ${inputs.businessName}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 13px; color: #111; padding: 32px; line-height: 1.6; }
        h1 { font-size: 22px; font-weight: 900; margin-bottom: 4px; }
        h2 { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; margin: 20px 0 8px; }
        h3 { font-size: 13px; font-weight: 700; margin-bottom: 6px; }
        .meta { color: #6b7280; font-size: 12px; margin-bottom: 24px; }
        .card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 16px; page-break-inside: avoid; }
        .row { display: flex; gap: 16px; margin-bottom: 16px; }
        .col { flex: 1; }
        ul { padding-left: 16px; }
        li { margin-bottom: 4px; }
        .tag { display: inline-block; background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe; border-radius: 6px; padding: 2px 8px; font-size: 11px; font-weight: 700; margin-right: 6px; }
        .seq-item { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
        .day { background: #2563eb; color: white; border-radius: 6px; padding: 2px 8px; font-size: 11px; font-weight: 800; white-space: nowrap; }
        .ch { background: #f3f4f6; border-radius: 6px; padding: 2px 8px; font-size: 11px; font-weight: 700; white-space: nowrap; }
        pre { white-space: pre-wrap; font-family: inherit; font-size: 13px; }
        @media print { body { padding: 20px; } }
      </style>
    </head><body>
      <h1>Outreach Strategy — ${inputs.businessName}</h1>
      <p class="meta">Generated by ${companyName} · ${new Date().toLocaleDateString()}</p>

      <div class="card">
        <h2>Executive Summary</h2>
        <p>${strategy.executive_summary || ''}</p>
        <div style="margin-top:12px">
          <span class="tag">📦 ${strategy.recommended_package || ''}</span>
          <span class="tag">⏱ ${strategy.timeline || ''}</span>
          <span class="tag">🎯 ${strategy.success_probability || 0}% Win Rate</span>
        </div>
      </div>

      <div class="row">
        <div class="col card">
          <h2>Pain Points</h2>
          <ul>${(strategy.pain_analysis || []).map(p => `<li>${p}</li>`).join('')}</ul>
        </div>
        <div class="col card">
          <h2>Value Propositions</h2>
          <ul>${(strategy.value_props || []).map(v => `<li>${v}</li>`).join('')}</ul>
        </div>
      </div>

      <div class="card">
        <h2>Outreach Sequence</h2>
        ${(strategy.outreach_sequence || []).map(s => `
          <div class="seq-item">
            <span class="day">Day ${s.day}</span>
            <span class="ch">${s.channel}</span>
            <div><strong>${s.action}</strong> — ${s.goal}</div>
          </div>`).join('')}
      </div>

      <div class="card">
        <h2>Email Template</h2>
        <h3>Subject: ${strategy.email_template?.subject || ''}</h3>
        <pre>${(strategy.email_template?.body || '').replace(/\\n/g, '\n')}</pre>
      </div>

      <div class="card">
        <h2>WhatsApp Script</h2>
        <pre>${strategy.whatsapp_script || ''}</pre>
      </div>

      <div class="card">
        <h2>Call Script</h2>
        <p><strong>Opener:</strong> ${strategy.call_script?.opener || ''}</p>
        <p style="margin-top:8px"><strong>Pitch:</strong> ${strategy.call_script?.pitch || ''}</p>
        <p style="margin-top:8px"><strong>Objection:</strong> ${strategy.call_script?.objection_handling || ''}</p>
        <p style="margin-top:8px"><strong>Close:</strong> ${strategy.call_script?.close || ''}</p>
      </div>

      <div class="card">
        <h2>LinkedIn Message</h2>
        <p>${strategy.linkedin_message || ''}</p>
      </div>
    </body></html>`);
    win.document.close();
    setTimeout(() => { win.print(); }, 400);
  };

  useEffect(() => {
    if (location.state) {
      setInputs(prev => ({ ...prev, ...location.state }));
    }
  }, []);

  const set = (k, v) => setInputs(p => ({ ...p, [k]: v }));

  const handleBuild = async () => {
    if (!inputs.businessName) { setError('Enter business name to continue.'); return; }
    setError('');
    setLoading(true);
    setStrategy(null);
    try {
      const result = await buildStrategy(inputs, companyName);
      setStrategy(result);
      setSaved(false);
      setActiveTab('sequence');
      toast({ title: '✓ Strategy ready', description: 'Your AI outreach plan is generated.' });
    } catch (e) {
      setError(e.name === 'AbortError' ? 'Request timed out. Try again.' : e.message);
    }
    setLoading(false);
  };

  const TABS = [
    { key: 'sequence', label: 'Outreach Sequence', icon: Target },
    { key: 'email', label: 'Email Template', icon: Mail },
    { key: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
    { key: 'call', label: 'Call Script', icon: Phone },
    { key: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            {location.state?.businessName && (
              <button onClick={() => navigate('/lead-finder')}
                className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary mb-2 transition-colors">
                <ArrowLeft size={12} /> Back to Lead Finder
              </button>
            )}
            <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">AI Strategy Builder</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Generate a full outreach plan for any prospect</p>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={handleToggleSaved}
              className={`flex items-center gap-1.5 h-9 px-4 rounded-2xl border text-xs font-black transition-all
                ${showSaved ? 'bg-primary text-white border-primary shadow-blue-glow' : 'bg-card border-border text-foreground hover:bg-muted'}`}
            >
              <BookMarked size={13} /> Saved Strategies
            </motion.button>
            <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-2xl">
              <Brain size={13} className="text-primary" />
              <span className="text-xs font-bold text-primary">Powered by Llama 3.3</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Saved Strategies Panel */}
      <AnimatePresence>
        {showSaved && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="bg-card border border-border rounded-3xl p-5 shadow-card-light"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                <BookMarked size={14} className="text-primary" /> Saved Strategies
              </h3>
              {savedList.length > 0 && (
                <button onClick={fetchSaved} className="text-[11px] text-muted-foreground hover:text-primary font-bold transition-colors">
                  Refresh
                </button>
              )}
            </div>

            {loadingSaved ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 size={18} className="animate-spin text-primary" />
              </div>
            ) : savedList.length === 0 ? (
              <div className="text-center py-8">
                <FileText size={28} className="text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground font-medium">No saved strategies yet</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Generate a strategy and click "Save Strategy"</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {savedList.map(item => (
                  <div key={item.id}
                    className="group relative bg-muted/40 hover:bg-muted border border-border hover:border-primary/30 rounded-2xl p-4 cursor-pointer transition-all"
                    onClick={() => handleLoadSaved(item)}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="w-8 h-8 rounded-xl btn-primary-grad flex items-center justify-center flex-shrink-0 shadow-blue-glow">
                        <span className="text-xs font-black text-white">{item.prospect_name?.charAt(0)}</span>
                      </div>
                      <button
                        onClick={(e) => handleDeleteSaved(item.id, e)}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 transition-all p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <p className="text-[13px] font-black text-foreground truncate">{item.prospect_name}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{item.inputs?.industry || 'General'} · {item.inputs?.location || 'UAE'}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        {item.result?.success_probability || 0}% win rate
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="mt-3 w-full py-1.5 rounded-xl bg-primary/10 text-primary text-[11px] font-black text-center opacity-0 group-hover:opacity-100 transition-all">
                      Load Strategy →
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Form */}
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
        className="bg-card border border-border rounded-3xl p-6 shadow-card-light">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl btn-primary-grad flex items-center justify-center">
              <Briefcase size={13} className="text-white" />
            </div>
            <h3 className="text-sm font-black text-foreground">Prospect Details</h3>
          </div>
          {location.state?.businessName && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
              <Zap size={11} className="text-emerald-600" />
              <span className="text-[11px] font-black text-emerald-600">Pre-filled from lead</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          {[
            { key: 'businessName', label: 'Business Name *', placeholder: 'e.g. Al Baraka Restaurant', icon: Building2 },
            { key: 'decisionMaker', label: 'Decision Maker', placeholder: 'e.g. Ahmed (Owner)', icon: Users },
            { key: 'location', label: 'Location', placeholder: 'e.g. Dubai Marina', icon: MapPin },
            { key: 'budget', label: 'Budget Range', placeholder: 'e.g. AED 3,000–8,000/month', icon: TrendingUp },
          ].map(f => (
            <div key={f.key}>
              <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">{f.label}</label>
              <div className="relative">
                <f.icon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={inputs[f.key]}
                  onChange={e => set(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="w-full h-11 pl-9 pr-4 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 focus:bg-card transition-all text-foreground placeholder:text-muted-foreground/50"
                />
              </div>
            </div>
          ))}

          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Industry</label>
            <select value={inputs.industry} onChange={e => set('industry', e.target.value)}
              className="w-full h-11 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground cursor-pointer">
              <option value="">Select industry</option>
              {['Restaurant & F&B','Real Estate','Retail & E-commerce','Healthcare & Clinics','Education','Hospitality','Construction','Finance & Legal','Fashion & Beauty','Automotive'].map(i => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Service Needed</label>
            <select value={inputs.serviceNeeded} onChange={e => set('serviceNeeded', e.target.value)}
              className="w-full h-11 px-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 text-foreground cursor-pointer">
              <option value="">Select service</option>
              {['Website Design & Development','SEO & Content Marketing','Social Media Management','Branding & Identity','Google & Meta Ads','Full Digital Marketing Retainer','App Development','Video Production'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1.5 block">Known Pain Points / Context</label>
          <textarea
            value={inputs.painPoints}
            onChange={e => set('painPoints', e.target.value)}
            placeholder="e.g. No website, only Instagram, losing customers to competitors, wants more walk-ins..."
            rows={2}
            className="w-full px-4 py-3 bg-muted/50 border border-border rounded-2xl text-sm outline-none focus:border-primary/50 focus:bg-card transition-all text-foreground placeholder:text-muted-foreground/50 resize-none"
          />
        </div>

        {error && (
          <div className="flex items-center gap-2 mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-2xl">
            <AlertCircle size={13} className="text-destructive flex-shrink-0" />
            <p className="text-xs text-destructive font-semibold">{error}</p>
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          onClick={handleBuild}
          disabled={loading}
          className="mt-5 w-full h-12 btn-primary-grad text-white font-black rounded-2xl flex items-center justify-center gap-2.5 shadow-blue-glow disabled:opacity-60 transition-all"
        >
          {loading
            ? <><Loader2 size={16} className="animate-spin" /> Building strategy…</>
            : <><Brain size={16} /><Sparkles size={14} /> Build AI Outreach Strategy</>}
        </motion.button>
      </motion.div>

      {/* Strategy Output */}
      <AnimatePresence>
        {strategy && (
          <motion.div ref={printRef} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">

            {/* Action bar */}
            <div className="flex items-center justify-between flex-wrap gap-2">
              <p className="text-xs font-bold text-muted-foreground">
                Strategy for <span className="text-foreground">{inputs.businessName}</span>
              </p>
              <div className="flex items-center gap-2">
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={handleExportPDF}
                  className="flex items-center gap-1.5 h-9 px-4 rounded-2xl border border-border bg-card text-xs font-black text-foreground hover:bg-muted transition-colors"
                >
                  <Download size={13} /> Export PDF
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={handleSave}
                  disabled={saving || saved}
                  className={`flex items-center gap-1.5 h-9 px-4 rounded-2xl text-xs font-black transition-all
                    ${saved
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 border border-emerald-200'
                      : 'btn-primary-grad text-white shadow-blue-glow disabled:opacity-60'}`}
                >
                  {saved
                    ? <><BookMarked size={13} /> Saved</>
                    : saving
                    ? <><Loader2 size={13} className="animate-spin" /> Saving…</>
                    : <><Save size={13} /> Save Strategy</>}
                </motion.button>
              </div>
            </div>

            {/* Summary Card */}
            <div className="bg-card border border-border rounded-3xl p-6 shadow-card-light">
              <div className="flex items-start gap-5 flex-wrap">
                <ScoreRing value={strategy.success_probability || 70} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap size={14} className="text-primary" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-primary">Executive Summary</span>
                  </div>
                  <p className="text-sm text-foreground font-semibold leading-relaxed mb-3">{strategy.executive_summary}</p>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-[11px] font-bold text-primary">
                      📦 {strategy.recommended_package}
                    </span>
                    <span className="px-3 py-1 bg-muted border border-border rounded-full text-[11px] font-bold text-muted-foreground">
                      ⏱ {strategy.timeline}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pain + Value props */}
              <div className="grid sm:grid-cols-2 gap-4 mt-5">
                <div className="bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/40 rounded-2xl p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-red-500 mb-2.5">Pain Points Identified</p>
                  <ul className="space-y-1.5">
                    {(strategy.pain_analysis || []).map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-[12px] text-foreground">
                        <AlertCircle size={11} className="text-red-400 mt-0.5 flex-shrink-0" />{p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 rounded-2xl p-4">
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 mb-2.5">Value Propositions</p>
                  <ul className="space-y-1.5">
                    {(strategy.value_props || []).map((v, i) => (
                      <li key={i} className="flex items-start gap-2 text-[12px] text-foreground">
                        <Check size={11} className="text-emerald-500 mt-0.5 flex-shrink-0" />{v}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-card border border-border rounded-3xl shadow-card-light overflow-hidden">
              {/* Tab bar */}
              <div className="flex overflow-x-auto border-b border-border bg-muted/30">
                {TABS.map(t => (
                  <button key={t.key} onClick={() => setActiveTab(t.key)}
                    className={`flex items-center gap-1.5 px-4 py-3.5 text-[11px] font-black whitespace-nowrap transition-all border-b-2 flex-shrink-0
                      ${activeTab === t.key
                        ? 'border-primary text-primary bg-card'
                        : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                    <t.icon size={12} />{t.label}
                  </button>
                ))}
              </div>

              <div className="p-6">
                {/* Outreach Sequence */}
                {activeTab === 'sequence' && (
                  <div className="space-y-3">
                    <p className="text-[11px] text-muted-foreground font-semibold mb-4">Follow this sequence for best results. Each touchpoint builds on the last.</p>
                    {(strategy.outreach_sequence || []).map((step, i) => {
                      const Icon = CHANNEL_ICONS[step.channel] || CHANNEL_ICONS.Default;
                      const colorClass = CHANNEL_COLORS[step.channel] || 'bg-muted text-muted-foreground';
                      return (
                        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                          className="flex items-start gap-4">
                          <div className="flex flex-col items-center">
                            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                              <Icon size={15} />
                            </div>
                            {i < (strategy.outreach_sequence.length - 1) && <div className="w-0.5 h-6 bg-border mt-1" />}
                          </div>
                          <div className="flex-1 pb-2">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Day {step.day}</span>
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${colorClass}`}>{step.channel}</span>
                            </div>
                            <p className="text-[13px] font-bold text-foreground">{step.action}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">Goal: {step.goal}</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {/* Email */}
                {activeTab === 'email' && strategy.email_template && (
                  <div className="space-y-4">
                    <div className="bg-muted/50 border border-border rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Subject Line</span>
                        <CopyButton text={strategy.email_template.subject} />
                      </div>
                      <p className="text-sm font-bold text-foreground">{strategy.email_template.subject}</p>
                    </div>
                    <div className="bg-muted/30 border border-border rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">Email Body</span>
                        <CopyButton text={strategy.email_template.body} />
                      </div>
                      <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap font-medium">{strategy.email_template.body}</div>
                    </div>
                  </div>
                )}

                {/* WhatsApp */}
                {activeTab === 'whatsapp' && (
                  <div className="space-y-3">
                    <p className="text-[11px] text-muted-foreground font-semibold">Keep it short and personal. No links in first message.</p>
                    <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <MessageSquare size={13} className="text-emerald-600" />
                          <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600">WhatsApp Message</span>
                        </div>
                        <CopyButton text={strategy.whatsapp_script} />
                      </div>
                      <p className="text-sm text-foreground font-medium leading-relaxed whitespace-pre-wrap">{strategy.whatsapp_script}</p>
                    </div>
                  </div>
                )}

                {/* Call Script */}
                {activeTab === 'call' && strategy.call_script && (
                  <div className="space-y-4">
                    {[
                      { label: 'Opener', key: 'opener', color: 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-600' },
                      { label: '30-Second Pitch', key: 'pitch', color: 'bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800 text-purple-600' },
                      { label: 'Handle Objection', key: 'objection_handling', color: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-600' },
                      { label: 'Close the Call', key: 'close', color: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-600' },
                    ].map(s => (
                      <div key={s.key} className={`border rounded-2xl p-4 ${s.color}`}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-black uppercase tracking-wider opacity-70">{s.label}</span>
                          <CopyButton text={strategy.call_script[s.key]} />
                        </div>
                        <p className="text-sm text-foreground font-medium leading-relaxed">{strategy.call_script[s.key]}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* LinkedIn */}
                {activeTab === 'linkedin' && (
                  <div className="space-y-3">
                    <p className="text-[11px] text-muted-foreground font-semibold">Send as a connection request note. Max 300 characters.</p>
                    <div className="bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Linkedin size={13} className="text-sky-600" />
                          <span className="text-[10px] font-black uppercase tracking-wider text-sky-600">Connection Message</span>
                        </div>
                        <CopyButton text={strategy.linkedin_message} />
                      </div>
                      <p className="text-sm text-foreground font-medium leading-relaxed">{strategy.linkedin_message}</p>
                      <p className="text-[10px] text-muted-foreground mt-2">{strategy.linkedin_message?.length || 0} / 300 characters</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {!strategy && !loading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="text-center py-16">
          <div className="w-16 h-16 rounded-3xl btn-primary-grad flex items-center justify-center mx-auto mb-4 shadow-blue-glow">
            <Brain size={26} className="text-white" />
          </div>
          <h3 className="text-lg font-black text-foreground mb-2">Fill in prospect details above</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            AI generates a full outreach plan — email, WhatsApp, call script, LinkedIn message, and a day-by-day sequence.
          </p>
        </motion.div>
      )}
    </div>
  );
}
