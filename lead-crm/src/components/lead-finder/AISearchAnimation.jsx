import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Network, TrendingUp, Sparkles, Check } from 'lucide-react';

const steps = [
  { icon: Globe, title: 'Scanning UAE Business Landscape', subtitle: 'Searching active businesses across Dubai, Abu Dhabi & UAE' },
  { icon: Network, title: 'Analyzing Digital Presence Gaps', subtitle: 'Detecting businesses with weak websites, SEO & social media' },
  { icon: TrendingUp, title: 'Scoring Lead Potential', subtitle: 'Ranking by budget signal, growth stage & service fit' },
  { icon: Sparkles, title: 'Generating Qualified Leads', subtitle: 'Building outreach-ready profiles for your services' },
];

export default function AISearchAnimation({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stepDuration = 2000;
    const progInt = setInterval(() => {
      setProgress(prev => {
        const target = ((currentStep + 1) / steps.length) * 100;
        if (prev < target) return Math.min(prev + 1.8, target);
        return prev;
      });
    }, 25);
    const stepTimer = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= steps.length - 1) {
          clearInterval(stepTimer);
          clearInterval(progInt);
          setTimeout(() => onComplete?.(), 600);
          return prev;
        }
        return prev + 1;
      });
    }, stepDuration);
    return () => { clearInterval(stepTimer); clearInterval(progInt); };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="bg-card rounded-3xl border border-border p-8 md:p-12 shadow-card-light max-w-lg mx-auto"
    >
      {/* Orb */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          <motion.div
            animate={{ boxShadow: ['0 0 0 0 rgba(41,171,226,0)', '0 0 0 18px rgba(41,171,226,0.12)', '0 0 0 0 rgba(41,171,226,0)'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-20 h-20 rounded-full btn-primary-grad flex items-center justify-center"
          >
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}>
              <Sparkles size={26} className="text-white" />
            </motion.div>
          </motion.div>
          {/* Ring orbits */}
          {[40, 60].map((size, i) => (
            <motion.div
              key={i}
              animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
              transition={{ duration: 4 + i * 2, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 m-auto rounded-full border border-primary/20"
              style={{ width: `${size + 40}px`, height: `${size + 40}px`, top: `calc(50% - ${(size + 40) / 2}px)`, left: `calc(50% - ${(size + 40) / 2}px)` }}
            />
          ))}
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3 mb-7">
        {steps.map((step, i) => {
          const isActive = i === currentStep;
          const isDone = i < currentStep;
          return (
            <motion.div key={i} animate={{ opacity: isDone || isActive ? 1 : 0.35 }} className="flex items-start gap-3.5">
              <div className={`w-9 h-9 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all duration-300
                ${isDone ? 'bg-emerald-100 dark:bg-emerald-900/30' : isActive ? 'btn-primary-grad' : 'bg-muted'}`}>
                {isDone
                  ? <Check size={15} className="text-emerald-600 dark:text-emerald-400" />
                  : <step.icon size={15} className={isActive ? 'text-white' : 'text-muted-foreground'} />
                }
              </div>
              <div className="pt-1.5">
                <p className={`text-[13px] font-bold ${isActive ? 'text-foreground' : isDone ? 'text-muted-foreground' : 'text-muted-foreground/50'}`}>
                  {step.title}
                </p>
                <AnimatePresence>
                  {isActive && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-[11px] text-muted-foreground mt-0.5"
                    >
                      {step.subtitle}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Progress */}
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full btn-primary-grad"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>
      <p className="text-center text-xs text-muted-foreground mt-2 font-semibold">{Math.round(progress)}% complete</p>
    </motion.div>
  );
}