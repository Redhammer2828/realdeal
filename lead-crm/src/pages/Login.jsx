import React, { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { LogIn, Eye, EyeOff, Loader2, Zap, ArrowLeft, Sparkles, Mail } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { AnimatedOctopus } from "@/components/ui/animated-octopus"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password })
      if (err) throw err
      navigate("/dashboard")
    } catch (err) {
      setError(err.message || "Invalid email or password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen font-body bg-slate-50">
      {/* Left Panel: Animated Octopus Container */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between bg-gradient-to-b from-[#e0f2fe] via-[#bae6fd] to-primary/20 p-12 overflow-hidden items-center border-r border-slate-200 shadow-[inset_-20px_0_40px_rgba(0,0,0,0.02)]">
        {/* Abstract Background Waves */}
        <div className="absolute bottom-0 left-0 right-0 h-[400px] bg-gradient-to-t from-primary/30 to-transparent pointer-events-none rounded-t-[100%]" />
        
        <div className="relative z-20 w-full flex justify-between items-start">
          <Link to="/" className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary transition-colors bg-white/50 px-4 py-2 rounded-full backdrop-blur-md border border-white">
            <ArrowLeft size={16} /> Back to site
          </Link>
          <div className="flex items-center gap-2 text-sm font-bold text-primary bg-white/50 px-4 py-2 rounded-full backdrop-blur-md border border-white">
            <Sparkles size={16} /> realleaddeal AI CRM
          </div>
        </div>

        <div className="relative z-20 flex flex-col items-center justify-center flex-1 w-full mt-10">
          <h2 className="text-4xl font-black text-slate-800 text-center mb-4 tracking-tight leading-tight">
            Meet your new <br/><span className="text-primary">Sales Assistant.</span>
          </h2>
          <p className="text-slate-600 text-center font-medium max-w-sm mb-16">
            Watch as AI finds, enriches, and engages your prospects.
          </p>

          {/* Interactive Octopus Component */}
          <AnimatedOctopus 
            isTyping={isTyping} 
            passwordLength={password.length} 
            showPassword={showPassword} 
          />
        </div>
      </div>

      {/* Right Panel: Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 relative z-10 bg-white">
        {/* Mobile Header */}
        <div className="absolute top-8 left-8 lg:hidden">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-primary transition-colors">
            <ArrowLeft size={16} /> Back
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[400px] relative"
        >
          {/* Logo */}
          <div className="flex flex-col items-center gap-4 mb-10 text-center">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-14 h-14 rounded-2xl btn-primary-grad flex items-center justify-center shadow-blue-glow"
            >
              <Zap size={28} className="text-white" strokeWidth={2.5} />
            </motion.div>
            <div>
              <span className="text-3xl font-black tracking-tight text-slate-900 leading-none">
                real<span className="text-primary">lead</span>deal
              </span>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2">AI-Powered Sales Platform</p>
            </div>
          </div>

          <div className="mb-8 text-center">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
              Welcome back
            </h1>
            <p className="text-base text-slate-500 font-medium">Please enter your details to sign in.</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl bg-rose-50 text-rose-600 text-sm border border-rose-100 font-medium flex items-start gap-3"
            >
              <div className="w-5 h-5 rounded-full bg-rose-200/50 flex items-center justify-center shrink-0 mt-0.5">
                <span className="text-rose-600 text-xs font-bold">!</span>
              </div>
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-bold text-slate-700 block ml-1">
                Email
              </label>
              <div className="relative group">
                <input
                  id="email" type="email" placeholder="you@example.com"
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setIsTyping(true)}
                  onBlur={() => setIsTyping(false)}
                  required autoFocus
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-white text-base font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:shadow-[0_0_0_4px_rgba(41,171,226,0.1)]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label htmlFor="password" className="text-sm font-bold text-slate-700 block">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-bold text-primary hover:text-primary/80 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <input
                  id="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••"
                  value={password} 
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setIsTyping(true)}
                  onBlur={() => setIsTyping(false)}
                  required
                  className="w-full h-12 pl-4 pr-12 rounded-xl border-2 border-slate-200 bg-white text-base font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:shadow-[0_0_0_4px_rgba(41,171,226,0.1)]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-primary transition-colors focus:outline-none rounded-lg hover:bg-slate-50"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.01, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="w-full h-14 btn-primary-grad text-white text-lg font-black rounded-xl flex items-center justify-center gap-2 shadow-[0_8px_30px_rgba(41,171,226,0.3)] disabled:opacity-70 transition-all mt-6"
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Signing in…</>
              ) : (
                <>Log in</>
              )}
            </motion.button>
          </form>

          {/* Social Login */}
          <div className="mt-6">
            <button 
              type="button"
              className="w-full h-12 bg-white border-2 border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-bold rounded-xl flex items-center justify-center gap-2 transition-all"
            >
              <Mail className="w-5 h-5" />
              Log in with Google
            </button>
          </div>

          <p className="text-center text-sm font-medium text-slate-500 mt-10">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-bold hover:underline">
              Sign Up
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
