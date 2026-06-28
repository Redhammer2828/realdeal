import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/AuthContext';
import { CinematicBackground } from '@/components/ui/cinematic-bg';
import {
  Zap, Globe, Search, MessageSquare, Calendar, TrendingUp, 
  CheckCircle2, ArrowRight, Menu, X, Star, Users, MapPin, 
  Activity, Mail, LayoutDashboard, ChevronDown
} from 'lucide-react';

// Translations Dictionary
const translations = {
  en: {
    nav: { features: 'Features', workflow: 'Workflow', pricing: 'Pricing', faq: 'FAQ', login: 'Log in', getStarted: 'Get Started' },
    hero: {
      badge: 'Powered by Octapus.ae',
      title: 'Supercharge Sales with the Smartest AI Lead Discovery & CRM',
      subtitle: 'Stop wasting time on manual prospecting. Let AI find, enrich, and engage high-ticket local clients on autopilot while you focus on closing.',
      ctaPrimary: 'Start 14 Day Free Trial',
      ctaSub: 'No obligation, cancel at any time',
    },
    tabs: {
      title: 'Your all-in-one solution for business growth',
      subtitle: 'All the tools you need in one AI-powered platform',
      items: [
        { id: 'find', label: 'Find & Attract' },
        { id: 'qualify', label: 'Qualify & Enrich' },
        { id: 'engage', label: 'Engage & Pitch' },
        { id: 'close', label: 'Negotiate & Close' },
        { id: 'retain', label: 'Retain & Scale' }
      ]
    },
    tabContent: {
      find: {
        headline: "Stop chasing clients. Find the exact ones who need your help right now.",
        description: "We scan local map reviews, social buzz, and tech setups in seconds. You get a direct list of businesses with obvious, fixable gaps.",
        bullets: ["Map Scans & Local SEO Analysis", "Instagram & Facebook Ads Auditor", "Bad-Review Alerts for Immediate Outreach", "AI Lead Discovery Engine"]
      },
      qualify: {
        headline: "Know their flaws before they even answer your first message.",
        description: "Our background analysis checks their website speed, missing SEO tags, and social activity. You'll know exactly what's broken and how to fix it.",
        bullets: ["Automated SEO Auditing", "Performance & Core Web Vitals Reports", "Social Activity & Competitor Analysis", "Contact Details & Decision Maker Grabber"]
      },
      engage: {
        headline: "Banish cold emails. Send a personalized gameplan instead.",
        description: "Generate custom video script ideas, website improvement plans, or sample ad drafts. It's not spam; it's free upfront value that builds instant trust.",
        bullets: ["AI Pitch & Proposal Builder", "Tailored Action Plans & Audits", "Customized Outreach Email Sequences", "Multi-Channel Follow-up Templates"]
      },
      close: {
        headline: "Book appointments without the scheduling table-tennis.",
        description: "A simple, clean booking interface linked directly to your kanban pipeline. When a lead books, their status updates instantly without manual data entry.",
        bullets: ["Visual Sales Pipelines (Kanban)", "One-Click Scheduling & Calendar Sync", "SMS/WhatsApp Auto-Replies & Reminders", "Automated Deal Stage Transitions"]
      },
      retain: {
        headline: "Keep them happy, active, and singing your praises.",
        description: "Request reviews automatically, gather client feedback, and track subscription milestones to turn one-off clients into recurring revenue.",
        bullets: ["Automated Review Request Campaigns", "Client Satisfaction & NPS Tracking", "Recurring Subscription Management", "Automated Milestone & Check-in Emails"]
      }
    },
    features: {
      title: "Why top agencies choose realleaddeal",
      items: [
        { title: "Smart Outreach", desc: "AI-crafted emails that actually get replies.", icon: Mail },
        { title: "Local Dominance", desc: "Find businesses in your exact city instantly.", icon: MapPin },
        { title: "Unified CRM", desc: "Everything from first touch to signed contract.", icon: LayoutDashboard }
      ]
    },
    pricing: {
      title: "Simple, transparent pricing",
      plans: [
        { name: "Starter", price: "$97/mo", features: ["1,000 AI Leads/mo", "Basic CRM", "Email Outreach"] },
        { name: "Pro", price: "$297/mo", popular: true, features: ["Unlimited AI Leads", "Advanced Workflows", "SMS & WhatsApp", "White-label Reports"] },
        { name: "Agency", price: "$497/mo", features: ["Unlimited Everything", "API Access", "Dedicated Account Manager"] }
      ]
    },
    footer: { copyright: "© 2026 realleaddeal. Powered by Octapus.ae. All rights reserved." }
  },
  ar: {
    nav: { features: 'المميزات', workflow: 'سير العمل', pricing: 'الأسعار', faq: 'الأسئلة الشائعة', login: 'تسجيل الدخول', getStarted: 'ابدأ الآن' },
    hero: {
      badge: 'مدعوم من Octapus.ae',
      title: 'ضاعف مبيعاتك مع المنصة الأذكى للبحث عن العملاء وإدارة المبيعات',
      subtitle: 'توقف عن إضاعة الوقت في البحث اليدوي. دع الذكاء الاصطناعي يبحث، يثري، ويتواصل مع كبار العملاء المحليين تلقائياً بينما تركز أنت على إغلاق الصفقات.',
      ctaPrimary: 'ابدأ تجربتك المجانية لمدة ١٤ يوماً',
      ctaSub: 'بدون التزامات، يمكنك الإلغاء في أي وقت',
    },
    tabs: {
      title: 'حلك الشامل لنمو أعمالك',
      subtitle: 'كل الأدوات التي تحتاجها في منصة واحدة مدعومة بالذكاء الاصطناعي',
      items: [
        { id: 'find', label: 'البحث والجذب' },
        { id: 'qualify', label: 'التأهيل والإثراء' },
        { id: 'engage', label: 'التفاعل والتقديم' },
        { id: 'close', label: 'التفاوض والإغلاق' },
        { id: 'retain', label: 'الاستبقاء والنمو' }
      ]
    },
    tabContent: {
      find: {
        headline: "توقف عن مطاردة العملاء. اعثر على من يحتاجون مساعدتك الآن.",
        description: "نقوم بمسح تقييمات الخرائط المحلية، ونشاط وسائل التواصل الاجتماعي، والإعدادات التقنية في ثوانٍ. ستحصل على قائمة مباشرة بالشركات التي تعاني من فجوات واضحة وقابلة للإصلاح.",
        bullets: ["مسح الخرائط وتحليل تحسين محركات البحث المحلية", "مدقق إعلانات إنستغرام وفيسبوك", "تنبيهات التقييمات السلبية للتواصل الفوري", "محرك اكتشاف العملاء بالذكاء الاصطناعي"]
      },
      qualify: {
        headline: "اعرف نقاط ضعفهم قبل أن يردوا على رسالتك الأولى.",
        description: "يقوم تحليل الخلفية لدينا بالتحقق من سرعة موقعهم على الويب، والعلامات المفقودة لتحسين محركات البحث، والنشاط الاجتماعي. ستعرف بالضبط ما هو معطل وكيفية إصلاحه.",
        bullets: ["تدقيق آلي لتحسين محركات البحث", "تقارير الأداء والمقاييس الحيوية للويب", "تحليل النشاط الاجتماعي والمنافسين", "جلب تفاصيل الاتصال وصناع القرار"]
      },
      engage: {
        headline: "تخلص من رسائل البريد الباردة. أرسل خطة عمل مخصصة بدلاً من ذلك.",
        description: "أنشئ أفكار نصوص فيديو مخصصة، أو خطط تحسين مواقع الويب، أو مسودات إعلانات تجريبية. إنها ليست رسائل مزعجة؛ إنها قيمة مجانية مسبقة تبني ثقة فورية.",
        bullets: ["منشئ العروض التقديمية بالذكاء الاصطناعي", "خطط عمل وتدقيقات مخصصة", "تسلسلات بريد إلكتروني مخصصة للتواصل", "قوالب متابعة متعددة القنوات"]
      },
      close: {
        headline: "احجز المواعيد بدون لعبة بينج بونج الجدولة.",
        description: "واجهة حجز بسيطة ونظيفة مرتبطة مباشرة بمسار مبيعات كانبان الخاص بك. عندما يحجز عميل محتمل، يتم تحديث حالته على الفور دون إدخال بيانات يدوي.",
        bullets: ["مسارات المبيعات المرئية (كانبان)", "جدولة بنقرة واحدة ومزامنة التقويم", "ردود آلية ورسائل تذكير عبر الرسائل القصيرة/واتساب", "انتقالات تلقائية لمراحل الصفقات"]
      },
      retain: {
        headline: "حافظ على سعادتهم ونشاطهم وتحدثهم بإيجابية عنك.",
        description: "اطلب التقييمات تلقائيًا، واجمع ملاحظات العملاء، وتتبع معالم الاشتراك لتحويل العملاء لمرة واحدة إلى إيرادات متكررة.",
        bullets: ["حملات طلب التقييم الآلية", "تتبع رضا العملاء وصافي نقاط الترويج", "إدارة الاشتراكات المتكررة", "رسائل بريد إلكتروني آلية للمعالم والمتابعة"]
      }
    },
    features: {
      title: "لماذا تختار أفضل الوكالات realleaddeal",
      items: [
        { title: "تواصل ذكي", desc: "رسائل بريد إلكتروني مصاغة بالذكاء الاصطناعي تحصل على ردود فعلياً.", icon: Mail },
        { title: "هيمنة محلية", desc: "ابحث عن الشركات في مدينتك بدقة وعلى الفور.", icon: MapPin },
        { title: "إدارة علاقات عملاء موحدة", desc: "كل شيء من الاتصال الأول إلى العقد الموقع.", icon: LayoutDashboard }
      ]
    },
    pricing: {
      title: "أسعار بسيطة وشفافة",
      plans: [
        { name: "المبتدئ", price: "٩٧ دولار/شهر", features: ["١٠٠٠ عميل محتمل/شهر", "إدارة علاقات عملاء أساسية", "تواصل عبر البريد الإلكتروني"] },
        { name: "المحترف", price: "٢٩٧ دولار/شهر", popular: true, features: ["عملاء غير محدودين", "سير عمل متقدم", "رسائل قصيرة وواتساب", "تقارير بعلامتك التجارية"] },
        { name: "الوكالة", price: "٤٩٧ دولار/شهر", features: ["كل شيء غير محدود", "وصول API", "مدير حساب مخصص"] }
      ]
    },
    footer: { copyright: "© 2026 realleaddeal. مدعوم من Octapus.ae. جميع الحقوق محفوظة." }
  }
};

const VisualWidget = ({ activeTab }) => {
  return (
    <div className="relative w-full h-[380px] bg-slate-50/50 rounded-2xl border border-border/50 overflow-hidden flex items-center justify-center p-6 shadow-inner">
      <AnimatePresence mode="wait">
        {activeTab === 'find' && (
          <motion.div key="find" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="w-full max-w-sm">
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden">
              <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                <Search size={14} className="text-primary" />
                <div className="text-xs font-semibold text-slate-600 flex-1">Radar Scan Active...</div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <MapPin size={14} className="text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-800">Local Business {i}</div>
                        <div className="text-[10px] text-slate-500">Missing SSL • Poor Reviews</div>
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-[10px] font-bold">Hot Lead</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
        
        {activeTab === 'qualify' && (
          <motion.div key="qualify" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="w-full max-w-sm">
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="font-bold text-slate-800">Site Health Audit</div>
                <div className="text-2xl font-black text-rose-500">42/100</div>
              </div>
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>Performance</span><span className="text-rose-500">Poor</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500 w-[30%]" />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>SEO Optimization</span><span className="text-amber-500">Needs Work</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500 w-[55%]" />
                  </div>
                </div>
                <div className="mt-4 p-3 bg-rose-50 rounded-lg border border-rose-100 text-xs text-rose-700 flex items-start gap-2">
                  <Activity size={14} className="mt-0.5 shrink-0" />
                  <span>Detected critical speed issues. Perfect opportunity to pitch web development services.</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'engage' && (
          <motion.div key="engage" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="w-full max-w-md">
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden">
               <div className="p-3 bg-slate-800 text-white flex items-center gap-2">
                 <Mail size={14} className="text-slate-300" />
                 <div className="text-xs font-medium">New Campaign: Quick Wins</div>
               </div>
               <div className="p-5">
                 <div className="flex items-start gap-3 mb-4">
                   <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs">AI</div>
                   <div className="flex-1 bg-slate-50 p-3 rounded-tr-xl rounded-b-xl border border-slate-100 text-sm text-slate-700">
                     "Hey John, noticed your site takes 4.2s to load and lacks a Facebook pixel. I made a quick 2-min video showing how we fixed this for a competitor in your area. Mind if I send it over?"
                   </div>
                 </div>
                 <div className="flex items-center justify-end">
                    <button className="px-4 py-2 btn-primary-grad text-white rounded-lg text-xs font-bold shadow-blue-glow">Send Personalized Pitch</button>
                 </div>
               </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'close' && (
          <motion.div key="close" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="w-full flex gap-3 h-full pb-4">
             {/* Mini Kanban */}
             <div className="flex-1 bg-slate-100 rounded-xl p-3 flex flex-col gap-2">
               <div className="text-xs font-bold text-slate-500 uppercase">Follow Up</div>
               <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-200">
                 <div className="text-sm font-semibold text-slate-800">Sarah's Boutique</div>
                 <div className="text-[10px] text-slate-500 mt-1">$2,500 Web Package</div>
               </div>
             </div>
             <div className="flex-1 bg-slate-100 rounded-xl p-3 flex flex-col gap-2 relative">
               <div className="text-xs font-bold text-slate-500 uppercase">Meeting Booked</div>
               <motion.div 
                 initial={{ y: 20, opacity: 0 }}
                 animate={{ y: 0, opacity: 1 }}
                 transition={{ delay: 0.4 }}
                 className="bg-white p-3 rounded-lg shadow-md border border-primary/30 relative z-10"
               >
                 <div className="flex items-center gap-2 mb-2">
                   <Calendar size={12} className="text-primary" />
                   <span className="text-xs font-bold text-primary">Tomorrow, 2:00 PM</span>
                 </div>
                 <div className="text-sm font-semibold text-slate-800">TechFix LLC</div>
                 <div className="text-[10px] text-slate-500 mt-1">$5,000 SEO Retainer</div>
               </motion.div>
             </div>
          </motion.div>
        )}

        {activeTab === 'retain' && (
          <motion.div key="retain" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="w-full max-w-sm">
             <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-5">
               <div className="flex justify-between items-center mb-6">
                 <div>
                   <div className="text-sm font-bold text-slate-800">Review Generator</div>
                   <div className="text-xs text-slate-500">Auto-sent 3 days post-launch</div>
                 </div>
                 <div className="flex text-amber-400">
                   <Star size={16} fill="currentColor" /><Star size={16} fill="currentColor" /><Star size={16} fill="currentColor" /><Star size={16} fill="currentColor" /><Star size={16} fill="currentColor" />
                 </div>
               </div>
               <div className="space-y-3">
                 <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm text-slate-700 italic">
                   "Octapus completely transformed our online presence. Our inbound leads doubled in 2 months!"
                 </div>
                 <div className="flex items-center gap-2 text-xs font-medium text-emerald-600">
                   <CheckCircle2 size={14} /> Posted to Google Business Profile
                 </div>
               </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [lang, setLang] = useState('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('find');
  
  const t = translations[lang];
  const isRTL = lang === 'ar';

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isRTL]);

  const handleAction = (path) => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate(path);
    }
  };

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  return (
    <div className={`min-h-screen bg-background text-foreground font-body ${isRTL ? 'font-arabic' : ''}`}>
      {/* Navbar */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl btn-primary-grad flex items-center justify-center shadow-blue-glow">
                <Zap size={20} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black tracking-tight leading-tight">
                  real<span className="text-primary">lead</span>deal
                </span>
                <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground/80 leading-none mt-0.5">
                  {t.hero.badge}
                </span>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <div className="flex gap-6 text-sm font-semibold text-slate-600">
                <a href="#features" className="hover:text-primary transition-colors">{t.nav.features}</a>
                <a href="#workflow" className="hover:text-primary transition-colors">{t.nav.workflow}</a>
                <a href="#pricing" className="hover:text-primary transition-colors">{t.nav.pricing}</a>
              </div>
              
              <div className="flex items-center gap-4 border-l border-border pl-6">
                <button 
                  onClick={toggleLanguage}
                  className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-primary transition-colors"
                >
                  <Globe size={16} />
                  {lang === 'en' ? 'العربية' : 'English'}
                </button>
                <button onClick={() => handleAction('/login')} className="text-sm font-bold text-slate-600 hover:text-primary transition-colors">
                  {t.nav.login}
                </button>
                <button 
                  onClick={() => handleAction('/register')}
                  className="px-5 py-2.5 rounded-xl btn-primary-grad text-white text-sm font-bold shadow-blue-glow hover:-translate-y-0.5 transition-transform"
                >
                  {t.nav.getStarted}
                </button>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center gap-4">
              <button onClick={toggleLanguage} className="text-sm font-bold text-slate-600">
                {lang === 'en' ? 'العربية' : 'EN'}
              </button>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600">
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-border/50 bg-white/95 backdrop-blur-md overflow-hidden"
            >
              <div className="flex flex-col px-4 py-6 gap-4">
                <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-slate-700 p-2">{t.nav.features}</a>
                <a href="#workflow" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-slate-700 p-2">{t.nav.workflow}</a>
                <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-slate-700 p-2">{t.nav.pricing}</a>
                <div className="h-px bg-slate-100 my-2" />
                <button onClick={() => { setMobileMenuOpen(false); handleAction('/login'); }} className="text-sm font-bold text-slate-700 p-2 text-left">
                  {t.nav.login}
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); handleAction('/register'); }}
                  className="mt-2 w-full px-5 py-3 rounded-xl btn-primary-grad text-white text-sm font-bold text-center shadow-blue-glow"
                >
                  {t.nav.getStarted}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden min-h-[90vh] flex items-center bg-gradient-to-b from-[#e0f2fe] via-[#bae6fd]/50 to-slate-50">
        {/* Abstract Background Waves (matching login) */}
        <div className="absolute bottom-0 left-0 right-0 h-[400px] bg-gradient-to-t from-primary/10 to-transparent pointer-events-none rounded-t-[100%]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Text Side */}
          <div className="flex-1 text-center lg:text-left relative z-20 flex flex-col items-center lg:items-start">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/60 backdrop-blur-sm border border-white text-primary text-xs font-bold uppercase tracking-wider mb-6 shadow-sm"
            >
              <Star size={14} className="fill-primary" /> {t.hero.badge}
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 mb-6 leading-[1.1]"
            >
              {t.hero.title}
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-slate-700 mb-8 lg:mb-10 leading-relaxed font-medium px-4 lg:px-0"
            >
              {t.hero.subtitle}
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
            >
              <button 
                onClick={() => handleAction('/register')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl btn-primary-grad text-white text-lg font-black shadow-[0_8px_30px_rgba(41,171,226,0.3)] hover:scale-105 transition-all flex items-center justify-center gap-2"
              >
                {t.hero.ctaPrimary}
                <ArrowRight size={20} className={isRTL ? "rotate-180" : ""} />
              </button>
              <button 
                onClick={() => handleAction('/login')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white text-slate-700 border-2 border-white text-lg font-black shadow-sm hover:border-primary/20 hover:text-primary transition-all flex items-center justify-center gap-2"
              >
                See it in action
              </button>
            </motion.div>
          </div>

          {/* Motion Design UI Side */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex-1 relative w-full h-[400px] lg:h-[500px] flex justify-center items-center mt-2 lg:mt-0 perspective-[1000px] scale-75 sm:scale-90 lg:scale-100 origin-top lg:origin-right"
          >
             <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-full blur-3xl opacity-60" />
             
             {/* Floating Elements */}
             <motion.div 
               animate={{ y: [-10, 10, -10] }}
               transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
               className="absolute z-30 left-0 md:left-10 top-10 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/80 flex items-center gap-3"
             >
               <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                 <CheckCircle2 className="text-emerald-500" size={20} />
               </div>
               <div>
                 <div className="text-sm font-bold text-slate-800">Lead Qualified</div>
                 <div className="text-[10px] font-medium text-slate-500">TechCorp Inc.</div>
               </div>
             </motion.div>

             <motion.div 
               animate={{ y: [15, -15, 15] }}
               transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
               className="absolute z-20 right-0 md:right-5 top-32 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/80 flex items-center gap-3"
             >
               <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                 <Mail className="text-primary" size={20} />
               </div>
               <div>
                 <div className="text-sm font-bold text-slate-800">Email Sent</div>
                 <div className="text-[10px] font-medium text-slate-500">Auto-Pitch Delivered</div>
               </div>
             </motion.div>

             <motion.div 
               animate={{ y: [-12, 12, -12] }}
               transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
               className="absolute z-40 right-10 md:right-20 bottom-10 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/80 flex items-center gap-3"
             >
               <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                 <Calendar className="text-amber-500" size={20} />
               </div>
               <div>
                 <div className="text-sm font-bold text-slate-800">Meeting Booked</div>
                 <div className="text-[10px] font-medium text-slate-500">Tomorrow @ 2PM</div>
               </div>
             </motion.div>

             {/* Center Glow / Orb representing AI */}
             <div className="w-64 h-64 md:w-72 md:h-72 rounded-[40px] bg-gradient-to-br from-primary to-[#4DD0E1] shadow-[0_20px_60px_rgba(41,171,226,0.3)] flex items-center justify-center relative z-10 rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="absolute inset-2 border border-white/20 rounded-[32px]" />
                <div className="w-32 h-32 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-inner">
                  <Zap size={56} className="text-white drop-shadow-lg" />
                </div>
             </div>
          </motion.div>
        </div>
      </section>

      {/* Pictorial Features Section */}
      <section id="features" className="py-24 bg-slate-50 relative z-10 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24 lg:space-y-32">
          
          <div className="text-center max-w-3xl mx-auto mb-8 lg:mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">Everything you need to close more deals</h2>
            <p className="text-lg text-slate-500 font-medium px-4">Visual proof that our AI Assistant handles the heavy lifting.</p>
          </div>

          {/* Feature 1 */}
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 text-center lg:text-left px-4 lg:px-0">
               <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-4">AI Lead Discovery Dashboard</h3>
               <p className="text-base md:text-lg text-slate-600 mb-6 font-medium">Instantly find highly-qualified local businesses that need your services. The AI analyzes their web presence and highlights obvious gaps you can pitch.</p>
               <ul className="space-y-3 flex flex-col items-center lg:items-start">
                 <li className="flex items-center gap-3 font-semibold text-slate-700"><CheckCircle2 className="text-primary shrink-0" size={20}/> 1-Click Prospecting</li>
                 <li className="flex items-center gap-3 font-semibold text-slate-700"><CheckCircle2 className="text-primary shrink-0" size={20}/> Comprehensive Web Audits</li>
               </ul>
            </div>
            <div className="flex-1 w-full px-4 lg:px-0">
               <img src="/lead-finder-ui.png" alt="Lead Finder UI" className="w-full h-auto rounded-2xl md:rounded-3xl shadow-2xl shadow-slate-200 border border-white" />
            </div>
          </div>

          {/* Feature 2 (Reverse) */}
          <div className="flex flex-col lg:flex-row-reverse items-center gap-10 lg:gap-16">
            <div className="flex-1 text-center lg:text-left px-4 lg:px-0">
               <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-4">Automated Outreach Sequences</h3>
               <p className="text-base md:text-lg text-slate-600 mb-6 font-medium">Stop sending cold emails. Our visual flowchart builder lets you design personalized, multi-channel outreach campaigns that actually get replies.</p>
               <ul className="space-y-3 flex flex-col items-center lg:items-start">
                 <li className="flex items-center gap-3 font-semibold text-slate-700"><CheckCircle2 className="text-primary shrink-0" size={20}/> Visual Flowchart Builder</li>
                 <li className="flex items-center gap-3 font-semibold text-slate-700"><CheckCircle2 className="text-primary shrink-0" size={20}/> AI-Personalized Copywriting</li>
               </ul>
            </div>
            <div className="flex-1 w-full px-4 lg:px-0">
               <img src="/email-sequence-ui.png" alt="Email Sequence UI" className="w-full h-auto rounded-2xl md:rounded-3xl shadow-2xl shadow-slate-200 border border-white" />
            </div>
          </div>

          {/* Feature 3 */}
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 text-center lg:text-left px-4 lg:px-0">
               <h3 className="text-2xl md:text-3xl font-black text-slate-900 mb-4">Visual CRM Sales Pipeline</h3>
               <p className="text-base md:text-lg text-slate-600 mb-6 font-medium">Track every deal from discovery to closed-won. Drag and drop leads, manage follow-ups, and get a bird's eye view of your agency's revenue.</p>
               <ul className="space-y-3 flex flex-col items-center lg:items-start">
                 <li className="flex items-center gap-3 font-semibold text-slate-700"><CheckCircle2 className="text-primary shrink-0" size={20}/> Drag-and-Drop Kanban Board</li>
                 <li className="flex items-center gap-3 font-semibold text-slate-700"><CheckCircle2 className="text-primary shrink-0" size={20}/> Integrated Meeting Scheduler</li>
               </ul>
            </div>
            <div className="flex-1 w-full px-4 lg:px-0">
               <img src="/crm-pipeline-ui.png" alt="CRM Pipeline UI" className="w-full h-auto rounded-2xl md:rounded-3xl shadow-2xl shadow-slate-200 border border-white" />
            </div>
          </div>

        </div>
      </section>

      {/* GHL Style Tabs Section */}
      <section id="workflow" className="py-24 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-4">{t.tabs.title}</h2>
            <p className="text-lg text-slate-500 font-medium">{t.tabs.subtitle}</p>
          </div>

          {/* Tabs Navigation */}
          <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-12">
            {t.tabs.items.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${
                  activeTab === tab.id 
                  ? 'btn-primary-grad text-white shadow-blue-glow transform scale-105' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content Area */}
          <div className="bg-slate-50/80 rounded-3xl border border-slate-200/60 p-6 md:p-12 shadow-sm overflow-hidden">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
              {/* Text Side */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isRTL ? -20 : 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6 text-center lg:text-left"
                >
                  <div className="w-12 h-12 rounded-2xl btn-primary-grad flex items-center justify-center mb-6 shadow-blue-glow mx-auto lg:mx-0">
                    {activeTab === 'find' && <Search size={24} className="text-white" />}
                    {activeTab === 'qualify' && <Activity size={24} className="text-white" />}
                    {activeTab === 'engage' && <MessageSquare size={24} className="text-white" />}
                    {activeTab === 'close' && <Calendar size={24} className="text-white" />}
                    {activeTab === 'retain' && <Star size={24} className="text-white" />}
                  </div>
                  <h3 className="text-2xl md:text-3xl font-black text-slate-900 leading-tight">
                    {t.tabContent[activeTab].headline}
                  </h3>
                  <p className="text-slate-600 text-lg leading-relaxed px-4 lg:px-0">
                    {t.tabContent[activeTab].description}
                  </p>
                  <ul className="space-y-3 pt-4 flex flex-col items-center lg:items-start">
                    {t.tabContent[activeTab].bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-slate-700 font-medium">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => handleAction('/register')} className="mt-6 px-6 py-3 w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2 mx-auto lg:mx-0">
                    {t.hero.ctaPrimary} <ArrowRight size={16} className={isRTL ? "rotate-180" : ""} />
                  </button>
                </motion.div>
              </AnimatePresence>

              {/* Visual Side */}
              <div className="w-full flex justify-center mt-6 lg:mt-0">
                <VisualWidget activeTab={activeTab} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Light Footer */}
      <footer className="bg-white text-slate-500 py-16 border-t border-slate-200 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shadow-sm border border-slate-100">
                <Zap size={20} className="text-primary" />
              </div>
              <span className="text-xl font-black tracking-tight text-slate-900">
                real<span className="text-primary">lead</span>deal
              </span>
            </div>
            <p className="text-sm font-medium text-slate-400 max-w-xs text-center md:text-left">
              The smartest AI Lead Discovery & CRM platform, designed for modern agencies.
            </p>
          </div>
          
          <div className="flex items-center gap-8 text-sm font-semibold">
            <a href="#features" className="hover:text-primary transition-colors">{t.nav.features}</a>
            <a href="#workflow" className="hover:text-primary transition-colors">{t.nav.workflow}</a>
            <a href="#pricing" className="hover:text-primary transition-colors">{t.nav.pricing}</a>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs font-semibold">{t.footer.copyright}</p>
          <div className="flex gap-6 text-xs font-bold text-slate-400">
            <a href="#" className="hover:text-slate-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-600 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
