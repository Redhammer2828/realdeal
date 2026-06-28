import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, User, Loader2, Zap, Eye, EyeOff, ArrowLeft, Sparkles,
  ShieldCheck, RotateCcw
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { AnimatedOctopus } from '@/components/ui/animated-octopus';

// ── OTP input: 6 boxes ──────────────────────────────────────────────
function OtpInput({ value, onChange }) {
  const inputs = useRef([]);
  const digits = value.split('');

  const handleKey = (i, e) => {
    if (e.key === 'Backspace') {
      if (digits[i]) {
        const next = [...digits];
        next[i] = '';
        onChange(next.join(''));
      } else if (i > 0) {
        inputs.current[i - 1]?.focus();
      }
      return;
    }
    if (e.key === 'ArrowLeft' && i > 0) { inputs.current[i - 1]?.focus(); return; }
    if (e.key === 'ArrowRight' && i < 5) { inputs.current[i + 1]?.focus(); return; }
  };

  const handleChange = (i, e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) return;
    // Handle paste — fill from position i
    if (raw.length > 1) {
      const next = [...digits];
      for (let j = 0; j < raw.length && i + j < 6; j++) next[i + j] = raw[j];
      onChange(next.join('').slice(0, 6));
      inputs.current[Math.min(i + raw.length, 5)]?.focus();
      return;
    }
    const next = [...digits];
    next[i] = raw[0];
    onChange(next.join(''));
    if (i < 5) inputs.current[i + 1]?.focus();
  };

  useEffect(() => { inputs.current[0]?.focus(); }, []);

  return (
    <div className="flex gap-3 justify-center">
      {[0,1,2,3,4,5].map(i => (
        <input
          key={i}
          ref={el => inputs.current[i] = el}
          type="text" inputMode="numeric" maxLength={6}
          value={digits[i] || ''}
          onChange={e => handleChange(i, e)}
          onKeyDown={e => handleKey(i, e)}
          className="w-12 h-14 text-center text-2xl font-black rounded-xl border-2 border-slate-200 bg-white text-slate-900 outline-none transition-all focus:border-primary focus:shadow-[0_0_0_4px_rgba(41,171,226,0.12)] caret-transparent"
        />
      ))}
    </div>
  );
}

export default function Register() {
  const [step, setStep] = useState('form'); // 'form' | 'verify'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [otp, setOtp] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [focusedField, setFocusedField] = useState('idle');
  const navigate = useNavigate();

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const formProgress = [
    form.name.trim().length > 0,
    form.email.trim().length > 0,
    form.password.length >= 6,
    form.confirm.length > 0 && form.confirm === form.password,
  ].filter(Boolean).length;

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  // ── Step 1: Sign up ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.name } },
      });
      if (signUpErr) throw signUpErr;

      // If session exists (email confirm off) → go straight to onboarding
      if (data.session) {
        navigate('/onboarding');
        return;
      }

      // Otherwise show OTP step
      setStep('verify');
      setResendCooldown(60);
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
    setLoading(false);
  };

  // ── Step 2: Verify OTP ──
  const handleVerify = async (e) => {
    e?.preventDefault();
    if (otp.length < 6) { setError('Enter the 6-digit code'); return; }
    setError('');
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.verifyOtp({
        email: form.email,
        token: otp,
        type: 'signup',
      });
      if (err) throw err;
      navigate('/onboarding');
    } catch (err) {
      setError(err.message || 'Invalid code — try again');
      setOtp('');
    }
    setLoading(false);
  };

  // Auto-submit when all 6 digits entered
  useEffect(() => {
    if (step === 'verify' && otp.length === 6) handleVerify();
  }, [otp]);

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setError('');
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.resend({
        type: 'signup',
        email: form.email,
      });
      if (err) throw err;
      setResendCooldown(60);
      setOtp('');
    } catch (err) {
      setError(err.message || 'Could not resend');
    }
    setLoading(false);
  };

  const MOOD = {
    idle:     'AI Core starting... waiting for input.',
    name:     'Initializing profile... hello!',
    email:    'Connecting communication channels...',
    password: 'Encrypting security credentials...',
    confirm:  'Verifying systems... almost ready!',
  };
  const currentMood = step === 'verify' ? 'Checking your inbox for the code!' : (formProgress >= 4 ? null : MOOD[focusedField]);

  return (
    <div className="flex min-h-screen font-body bg-slate-50">

      {/* ── Left Panel ── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between bg-gradient-to-b from-[#e0f2fe] via-[#bae6fd] to-primary/20 p-12 overflow-hidden items-center border-r border-slate-200 shadow-[inset_-20px_0_40px_rgba(0,0,0,0.02)]">
        <div className="absolute bottom-0 left-0 right-0 h-[400px] bg-gradient-to-t from-primary/30 to-transparent pointer-events-none rounded-t-[100%]" />

        <div className="relative z-20 w-full flex justify-between items-start">
          <Link to="/" className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary transition-colors bg-white/50 px-4 py-2 rounded-full backdrop-blur-md border border-white">
            <ArrowLeft size={16} /> Back to site
          </Link>
          <div className="flex items-center gap-2 text-sm font-bold text-primary bg-white/50 px-4 py-2 rounded-full backdrop-blur-md border border-white">
            <Sparkles size={16} /> realleaddeal AI CRM
          </div>
        </div>

        <div className="relative z-20 flex flex-col items-center justify-center flex-1 w-full mt-6">
          <h2 className="text-4xl font-black text-slate-800 text-center mb-3 tracking-tight leading-tight">
            {step === 'verify'
              ? <>Check your <br /><span className="text-primary">inbox.</span></>
              : <>Power up your <br /><span className="text-primary">AI Teammate.</span></>}
          </h2>
          <p className="text-slate-600 text-center font-medium max-w-sm mb-10">
            {step === 'verify'
              ? `We sent a 6-digit code to ${form.email}`
              : 'Fill in your details to initialize your intelligent sales assistant.'}
          </p>

          <AnimatedOctopus
            mode="register"
            focusedField={step === 'verify' ? 'email' : focusedField}
            formProgress={step === 'verify' ? 4 : formProgress}
          />

          {currentMood && (
            <motion.p
              key={currentMood}
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
              className="mt-1 text-sm font-bold text-slate-600 text-center"
            >
              {currentMood}
            </motion.p>
          )}
        </div>
      </div>

      {/* ── Right Panel ── */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 bg-white relative z-10">

        <div className="absolute top-8 left-8 lg:hidden">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-primary transition-colors">
            <ArrowLeft size={16} /> Back
          </Link>
        </div>

        <AnimatePresence mode="wait">

          {/* ── FORM STEP ── */}
          {step === 'form' && (
            <motion.div key="form"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[400px]"
            >
              <div className="flex flex-col items-center gap-4 mb-8 text-center">
                <motion.div whileHover={{ scale: 1.05 }}
                  className="w-14 h-14 rounded-2xl btn-primary-grad flex items-center justify-center shadow-[0_8px_24px_rgba(41,171,226,0.35)]">
                  <Zap size={28} className="text-white" strokeWidth={2.5} />
                </motion.div>
                <div>
                  <span className="text-3xl font-black tracking-tight text-slate-900 leading-none">
                    real<span className="text-primary">lead</span>deal
                  </span>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2">AI-Powered Sales Platform</p>
                </div>
              </div>

              <div className="mb-7 text-center">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-1.5">Create your account</h1>
                <p className="text-base text-slate-500 font-medium">Start finding leads in minutes — free.</p>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="mb-5 p-4 rounded-2xl bg-rose-50 text-rose-600 text-sm border border-rose-100 font-medium flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-rose-200/50 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-rose-600 text-xs font-bold">!</span>
                  </div>
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 ml-1 block">Full name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input value={form.name} onChange={e => set('name', e.target.value)}
                      onFocus={() => setFocusedField('name')} onBlur={() => setFocusedField('idle')}
                      placeholder="Ahmed Al Mansouri" required autoFocus
                      className="w-full h-12 pl-11 pr-4 rounded-xl border-2 border-slate-200 bg-white text-base font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:shadow-[0_0_0_4px_rgba(41,171,226,0.1)]" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 ml-1 block">Work email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                      onFocus={() => setFocusedField('email')} onBlur={() => setFocusedField('idle')}
                      placeholder="you@company.com" required
                      className="w-full h-12 pl-11 pr-4 rounded-xl border-2 border-slate-200 bg-white text-base font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:shadow-[0_0_0_4px_rgba(41,171,226,0.1)]" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 ml-1 block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type={showPw ? 'text' : 'password'} value={form.password}
                      onChange={e => set('password', e.target.value)}
                      onFocus={() => setFocusedField('password')} onBlur={() => setFocusedField('idle')}
                      placeholder="Min 6 characters" required
                      className="w-full h-12 pl-11 pr-12 rounded-xl border-2 border-slate-200 bg-white text-base font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:shadow-[0_0_0_4px_rgba(41,171,226,0.1)]" />
                    <button type="button" onClick={() => setShowPw(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-primary transition-colors rounded-lg hover:bg-slate-50">
                      {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold text-slate-700 ml-1 block">Confirm password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input type={showConfirm ? 'text' : 'password'} value={form.confirm}
                      onChange={e => set('confirm', e.target.value)}
                      onFocus={() => setFocusedField('confirm')} onBlur={() => setFocusedField('idle')}
                      placeholder="Re-enter password" required
                      className="w-full h-12 pl-11 pr-12 rounded-xl border-2 border-slate-200 bg-white text-base font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:shadow-[0_0_0_4px_rgba(41,171,226,0.1)]" />
                    <button type="button" onClick={() => setShowConfirm(s => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-primary transition-colors rounded-lg hover:bg-slate-50">
                      {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <motion.button type="submit" disabled={loading}
                  whileHover={{ scale: 1.01, y: -2 }} whileTap={{ scale: 0.98 }}
                  className="w-full h-14 btn-primary-grad text-white text-lg font-black rounded-xl flex items-center justify-center gap-2 shadow-[0_8px_30px_rgba(41,171,226,0.3)] disabled:opacity-70 transition-all mt-2">
                  {loading
                    ? <><Loader2 className="w-5 h-5 animate-spin" /> Creating account…</>
                    : <>Get Started — it's free</>}
                </motion.button>
              </form>

              <p className="text-center text-sm font-medium text-slate-500 mt-8">
                Already have an account?{' '}
                <Link to="/login" className="text-primary font-bold hover:underline">Sign in</Link>
              </p>
            </motion.div>
          )}

          {/* ── VERIFY STEP ── */}
          {step === 'verify' && (
            <motion.div key="verify"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[400px]"
            >
              {/* Icon */}
              <div className="flex flex-col items-center gap-4 mb-8 text-center">
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
                  className="w-16 h-16 rounded-2xl bg-primary/10 border-2 border-primary/20 flex items-center justify-center">
                  <ShieldCheck size={32} className="text-primary" />
                </motion.div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">Verify your email</h1>
                  <p className="text-sm text-slate-500 font-medium mt-1">
                    Code sent to <span className="font-bold text-slate-700">{form.email}</span>
                  </p>
                </div>
              </div>

              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="mb-5 p-4 rounded-2xl bg-rose-50 text-rose-600 text-sm border border-rose-100 font-medium flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-rose-200/50 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-rose-600 text-xs font-bold">!</span>
                  </div>
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleVerify} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700 block text-center">Enter 6-digit code</label>
                  <OtpInput value={otp} onChange={setOtp} />
                </div>

                <motion.button type="submit" disabled={loading || otp.length < 6}
                  whileHover={{ scale: 1.01, y: -2 }} whileTap={{ scale: 0.98 }}
                  className="w-full h-14 btn-primary-grad text-white text-lg font-black rounded-xl flex items-center justify-center gap-2 shadow-[0_8px_30px_rgba(41,171,226,0.3)] disabled:opacity-50 transition-all">
                  {loading
                    ? <><Loader2 className="w-5 h-5 animate-spin" /> Verifying…</>
                    : <><ShieldCheck size={20} /> Verify & Continue</>}
                </motion.button>
              </form>

              {/* Resend */}
              <div className="mt-6 text-center">
                <p className="text-sm text-slate-500 font-medium mb-2">Didn't receive the code?</p>
                <button onClick={handleResend} disabled={resendCooldown > 0 || loading}
                  className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline disabled:text-slate-400 disabled:no-underline transition-colors">
                  <RotateCcw size={14} />
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend code'}
                </button>
              </div>

              {/* Back */}
              <button onClick={() => { setStep('form'); setError(''); setOtp(''); }}
                className="mt-4 w-full text-center text-sm font-medium text-slate-400 hover:text-slate-600 transition-colors">
                ← Use a different email
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
