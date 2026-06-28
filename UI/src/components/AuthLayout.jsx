import React from "react";
import { Zap } from "lucide-react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-primary/6 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-primary/4 blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl btn-primary-grad mb-4 shadow-blue-glow">
            <Zap className="w-7 h-7 text-white" strokeWidth={2.5} />
          </div>
          <div className="mb-1">
            <span className="text-xl font-black tracking-tight text-foreground">
              real<span className="text-primary">lead</span>eal
            </span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-foreground mt-3">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-1.5 text-sm">{subtitle}</p>}
        </div>

        <div className="bg-card rounded-3xl shadow-card-light border border-border p-7">
          {children}
        </div>

        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-5">{footer}</p>
        )}
      </div>
    </div>
  );
}