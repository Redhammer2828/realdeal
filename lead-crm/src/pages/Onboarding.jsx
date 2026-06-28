import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Globe, FileText, Sparkles, Loader2, Zap,
  CheckCircle2, Upload, ArrowRight, MapPin, Briefcase, Users
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { DottedSurface } from '@/components/ui/dotted-surface';
import { AnimatedOctopus } from '@/components/ui/animated-octopus';

const NVAPI_KEY = import.meta.env.VITE_NVAPI_API_KEY;

const INDUSTRIES = [
  'Digital Agency', 'Real Estate', 'E-commerce', 'Healthcare',
  'Education', 'Hospitality', 'Finance & Legal', 'Construction',
  'Retail', 'Technology', 'Manufacturing', 'Other',
];

async function scrapeWebsite(url) {
  // Use NVIDIA to generate company profile from URL
  const res = await fetch('/api/nvidia/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${NVAPI_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'meta/llama-3.1-8b-instruct',
      messages: [{
        role: 'user',
        content: `Analyze this company website URL and extract business information: ${url}

Return ONLY valid JSON (no markdown):
{
  "name": "company name from URL or domain",
  "industry": "most likely industry",
  "location": "city/country if detectable from URL",
  "description": "1-2 sentence description of what this company likely does",
  "services": ["service1", "service2", "service3"],
  "employee_count": "estimated range e.g. 1-10, 11-50, 51-200",
  "website": "${url}"
}`
      }],
      temperature: 0.3,
      max_tokens: 400,
    }),
  });
  if (!res.ok) throw new Error(`AI error ${res.status}`);
  const data = await res.json();
  let text = data.choices?.[0]?.message?.content?.trim() || '{}';
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
  const match = text.match(/\{[\s\S]*\}/);
  return match ? JSON.parse(match[0]) : {};
}

async function extractFromDoc(text) {
  const res = await fetch('/api/nvidia/chat/completions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${NVAPI_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'meta/llama-3.1-8b-instruct',
      messages: [{
        role: 'user',
        content: `Extract company information from this document text:

${text.slice(0, 3000)}

Return ONLY valid JSON (no markdown):
{
  "name": "company name",
  "industry": "industry type",
  "location": "city/country",
  "description": "brief company description",
  "services": ["service1", "service2"],
  "employee_count": "team size if mentioned",
  "website": "website if mentioned or empty"
}`
      }],
      temperature: 0.2,
      max_tokens: 400,
    }),
  });
  if (!res.ok) throw new Error(`AI error ${res.status}`);
  const data = await res.json();
  let text2 = data.choices?.[0]?.message?.content?.trim() || '{}';
  text2 = text2.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/i, '').trim();
  const match = text2.match(/\{[\s\S]*\}/);
  return match ? JSON.parse(match[0]) : {};
}

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=method, 2=details, 3=done
  const [method, setMethod] = useState(null); // 'url' | 'doc' | 'manual'
  const [url, setUrl] = useState('');
  const [docText, setDocText] = useState('');
  const [scraping, setScraping] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', industry: '', location: '', description: '', website: '', employee_count: '',
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleMethodContinue = async () => {
    if (method === 'url' && url) {
      setScraping(true);
      setError('');
      try {
        const info = await scrapeWebsite(url);
        setForm(f => ({
          name: info.name || f.name,
          industry: info.industry || f.industry,
          location: info.location || f.location,
          description: info.description || f.description,
          website: info.website || url,
          employee_count: info.employee_count || f.employee_count,
        }));
      } catch (e) {
        setError('Could not extract info — fill manually below.');
        setForm(f => ({ ...f, website: url }));
      }
      setScraping(false);
    } else if (method === 'doc' && docText) {
      setScraping(true);
      try {
        const info = await extractFromDoc(docText);
        setForm(f => ({
          name: info.name || f.name,
          industry: info.industry || f.industry,
          location: info.location || f.location,
          description: info.description || f.description,
          website: info.website || f.website,
          employee_count: info.employee_count || f.employee_count,
        }));
      } catch (e) {
        setError('Could not extract info — fill manually below.');
      }
      setScraping(false);
    }
    setStep(2);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setDocText(ev.target.result || '');
    reader.readAsText(file);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Company name is required'); return; }
    setSaving(true);
    setError('');
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Create company
      const { data: company, error: cErr } = await supabase
        .from('companies')
        .insert({ ...form, owner_id: user.id })
        .select()
        .single();
      if (cErr) throw cErr;

      // Add user as admin member
      const { error: mErr } = await supabase
        .from('company_members')
        .insert({ company_id: company.id, user_id: user.id, role: 'admin' });
      if (mErr) throw mErr;

      setStep(3);
      setTimeout(() => navigate('/'), 2000);
    } catch (e) {
      setError(e.message || 'Failed to save company');
    }
    setSaving(false);
  };

  const cardStyle = {
    background: 'rgba(255,255,255,0.92)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.8)',
    boxShadow: '0 25px 50px -12px rgba(41,171,226,0.15)',
  };

  const inputClass = "w-full h-11 px-3 rounded-2xl border text-sm outline-none transition-all text-gray-800 placeholder:text-gray-400 bg-white/70";

  return (
    <div className="relative flex flex-col items-center justify-center p-4 overflow-hidden" style={{ minHeight: '100vh' }}>
      {/* Premium Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#e0f2fe] via-[#bae6fd]/50 to-slate-50 z-0" />
      <div className="absolute inset-0 z-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(41,171,226,0.15) 0%, transparent 70%)' }} />

      {/* Fixed AI Assistant Octopus */}
      <div className="fixed bottom-[-40px] right-0 md:right-8 z-10 scale-75 md:scale-90 pointer-events-none origin-bottom">
         <AnimatedOctopus 
           mode="onboarding" 
           formProgress={0} 
           isTyping={scraping}
         />
      </div>

      {/* Top Logo */}
      <div className="relative z-10 flex items-center gap-3 mb-2 justify-center mt-8">
        <div className="w-10 h-10 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow">
          <Zap size={18} className="text-white" />
        </div>
        <span className="text-base font-black tracking-tight text-slate-900">real<span className="text-primary">lead</span>deal</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-xl relative z-20 flex flex-col items-center flex-1"
      >
        {/* Card Container */}
        <div className="w-full relative z-30 pb-20 mt-6">
          <AnimatePresence mode="wait">
            {/* Step 1: Choose method */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="rounded-3xl p-8 shadow-2xl relative" style={cardStyle}>
                
                {/* Step indicators */}
                <div className="flex items-center justify-center gap-2 mb-8">
                  {[1, 2, 3].map(s => (
                    <div key={s} className={`h-1.5 rounded-full transition-all duration-300 ${step >= s ? 'bg-primary w-8' : 'bg-slate-200 w-4'}`} />
                  ))}
                </div>

                <div className="text-center mb-8">
                  <h1 className="text-2xl font-black text-slate-900 mb-2">Set up your workspace</h1>
                  <p className="text-sm text-slate-500 font-medium">How would you like to build your company profile?</p>
                </div>

              <div className="space-y-4 mb-8">
                {/* URL option */}
                <button onClick={() => setMethod('url')}
                  className={`w-full p-5 rounded-2xl border-2 text-left transition-all duration-300 group ${method === 'url' ? 'border-primary bg-primary/5 shadow-[0_8px_30px_rgba(41,171,226,0.15)]' : 'border-slate-200 hover:border-primary/40 bg-white/50 hover:bg-white'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                      <Globe size={20} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-base font-black text-slate-900">Paste website URL</p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">AI scrapes and auto-fills your info</p>
                    </div>
                    {method === 'url' && <CheckCircle2 size={20} className="text-primary ml-auto drop-shadow-md" />}
                  </div>
                  {method === 'url' && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="mt-3 overflow-hidden">
                      <input type="url" value={url} onChange={e => setUrl(e.target.value)}
                        placeholder="https://yourcompany.com"
                        className="w-full h-10 px-3 rounded-xl border border-primary/30 text-sm outline-none bg-white text-gray-800 focus:border-primary" />
                    </motion.div>
                  )}
                </button>

                {/* Document option */}
                <button onClick={() => setMethod('doc')}
                  className={`w-full p-5 rounded-2xl border-2 text-left transition-all duration-300 group ${method === 'doc' ? 'border-primary bg-primary/5 shadow-[0_8px_30px_rgba(41,171,226,0.15)]' : 'border-slate-200 hover:border-primary/40 bg-white/50 hover:bg-white'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                      <FileText size={20} className="text-purple-600" />
                    </div>
                    <div>
                      <p className="text-base font-black text-slate-900">Upload document</p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Pitch deck or text file — AI extracts info</p>
                    </div>
                    {method === 'doc' && <CheckCircle2 size={20} className="text-primary ml-auto drop-shadow-md" />}
                  </div>
                  {method === 'doc' && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="mt-3 overflow-hidden">
                      <label className="flex items-center gap-2 w-full h-10 px-3 rounded-xl border border-dashed border-primary/30 text-sm text-gray-400 cursor-pointer hover:border-primary/60 bg-white">
                        <Upload size={14} className="text-primary" />
                        {docText ? `✓ Document loaded (${docText.length} chars)` : 'Upload .txt, .md, or paste text below'}
                        <input type="file" accept=".txt,.md,.csv" className="hidden" onChange={handleFileUpload} />
                      </label>
                      <textarea value={docText} onChange={e => setDocText(e.target.value)}
                        placeholder="Or paste your company description / pitch deck text here..."
                        rows={3}
                        className="w-full mt-2 px-3 py-2 rounded-xl border border-primary/20 text-sm outline-none bg-white text-gray-800 resize-none focus:border-primary placeholder:text-gray-300" />
                    </motion.div>
                  )}
                </button>

                {/* Manual option */}
                <button onClick={() => setMethod('manual')}
                  className={`w-full p-5 rounded-2xl border-2 text-left transition-all duration-300 group ${method === 'manual' ? 'border-primary bg-primary/5 shadow-[0_8px_30px_rgba(41,171,226,0.15)]' : 'border-slate-200 hover:border-primary/40 bg-white/50 hover:bg-white'}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                      <Building2 size={20} className="text-slate-500" />
                    </div>
                    <div>
                      <p className="text-base font-black text-slate-900">Fill manually</p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Enter details yourself</p>
                    </div>
                    {method === 'manual' && <CheckCircle2 size={20} className="text-primary ml-auto drop-shadow-md" />}
                  </div>
                </button>
              </div>

              {error && <p className="text-red-500 text-xs mb-3">{error}</p>}

              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={handleMethodContinue}
                disabled={!method || scraping}
                className="w-full h-14 btn-primary-grad text-white text-lg font-black rounded-2xl flex items-center justify-center gap-2 shadow-[0_8px_30px_rgba(41,171,226,0.3)] disabled:opacity-50 mt-4">
                {scraping
                  ? <><Loader2 size={20} className="animate-spin" /> AI extracting info…</>
                  : <><Sparkles size={20} /> Continue <ArrowRight size={20} /></>}
              </motion.button>
            </motion.div>
          )}

          {/* Step 2: Edit details */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              className="rounded-3xl p-8 shadow-2xl relative" style={cardStyle}>
              
              {/* Step indicators */}
              <div className="flex items-center justify-center gap-2 mb-8">
                {[1, 2, 3].map(s => (
                  <div key={s} className={`h-1.5 rounded-full transition-all duration-300 ${step >= s ? 'bg-primary w-8' : 'bg-slate-200 w-4'}`} />
                ))}
              </div>

              <div className="text-center mb-8">
                <h1 className="text-2xl font-black text-slate-900 mb-2">Company details</h1>
                <p className="text-sm text-slate-500 font-medium">
                  {method !== 'manual' ? 'AI pre-filled what it found — review and adjust.' : 'Tell us about your company.'}
                </p>
              </div>

              {error && <p className="text-red-500 text-xs mb-3 p-2 bg-red-50 rounded-xl">{error}</p>}

              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Company Name *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                    <input value={form.name} onChange={e => set('name', e.target.value)}
                      placeholder="e.g. Octapus Digital Agency"
                      className={inputClass + ' pl-10'}
                      style={{ borderColor: 'rgba(41,171,226,0.25)' }}
                      onFocus={e => e.target.style.borderColor = '#29ABE2'}
                      onBlur={e => e.target.style.borderColor = 'rgba(41,171,226,0.25)'} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Industry</label>
                    <select value={form.industry} onChange={e => set('industry', e.target.value)}
                      className={inputClass + ' cursor-pointer'}
                      style={{ borderColor: 'rgba(41,171,226,0.25)' }}>
                      <option value="">Select industry</option>
                      {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Team Size</label>
                    <select value={form.employee_count} onChange={e => set('employee_count', e.target.value)}
                      className={inputClass + ' cursor-pointer'}
                      style={{ borderColor: 'rgba(41,171,226,0.25)' }}>
                      <option value="">Select size</option>
                      {['1-5', '6-15', '16-50', '51-200', '200+'].map(s => <option key={s} value={s}>{s} people</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                    <input value={form.location} onChange={e => set('location', e.target.value)}
                      placeholder="e.g. Dubai, UAE"
                      className={inputClass + ' pl-10'}
                      style={{ borderColor: 'rgba(41,171,226,0.25)' }}
                      onFocus={e => e.target.style.borderColor = '#29ABE2'}
                      onBlur={e => e.target.style.borderColor = 'rgba(41,171,226,0.25)'} />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">Website</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                    <input value={form.website} onChange={e => set('website', e.target.value)}
                      placeholder="https://yourcompany.com"
                      className={inputClass + ' pl-10'}
                      style={{ borderColor: 'rgba(41,171,226,0.25)' }}
                      onFocus={e => e.target.style.borderColor = '#29ABE2'}
                      onBlur={e => e.target.style.borderColor = 'rgba(41,171,226,0.25)'} />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-1">What does your company do?</label>
                  <textarea value={form.description} onChange={e => set('description', e.target.value)}
                    placeholder="Brief description of your company and services..."
                    rows={2}
                    className="w-full px-3 py-2.5 rounded-2xl border text-sm outline-none transition-all text-gray-800 placeholder:text-gray-300 bg-white/70 resize-none"
                    style={{ borderColor: 'rgba(41,171,226,0.25)' }}
                    onFocus={e => e.target.style.borderColor = '#29ABE2'}
                    onBlur={e => e.target.style.borderColor = 'rgba(41,171,226,0.25)'} />
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button onClick={() => setStep(1)} className="h-14 px-6 rounded-2xl border-2 border-slate-200 text-base font-bold text-slate-500 hover:border-slate-300 hover:text-slate-700 hover:bg-slate-50 transition-colors">
                  Back
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={handleSave} disabled={saving}
                  className="flex-1 h-14 btn-primary-grad text-white text-lg font-black rounded-2xl flex items-center justify-center gap-2 shadow-[0_8px_30px_rgba(41,171,226,0.3)] disabled:opacity-60">
                  {saving ? <><Loader2 size={20} className="animate-spin" /> Creating workspace…</> : <>Launch workspace <ArrowRight size={20} /></>}
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Done */}
          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl p-10 shadow-2xl text-center relative" style={cardStyle}>
              
              <div className="flex items-center justify-center gap-2 mb-8">
                {[1, 2, 3].map(s => (
                  <div key={s} className={`h-1.5 rounded-full transition-all duration-300 ${step >= s ? 'bg-primary w-8' : 'bg-slate-200 w-4'}`} />
                ))}
              </div>

              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, delay: 0.2 }}
                className="w-24 h-24 rounded-full btn-primary-grad flex items-center justify-center mx-auto mb-6 shadow-[0_8px_30px_rgba(41,171,226,0.4)] relative">
                <CheckCircle2 size={48} className="text-white" />
                <div className="absolute inset-0 rounded-full border-4 border-white opacity-20 animate-ping" />
              </motion.div>
              <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">You're all set!</h1>
              <p className="text-base text-slate-500 font-medium leading-relaxed">
                <strong className="text-slate-800">{form.name}</strong> workspace created.<br />
                Redirecting to your dashboard…
              </p>
              <div className="mt-8 h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div className="h-full btn-primary-grad rounded-full"
                  initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2 }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
