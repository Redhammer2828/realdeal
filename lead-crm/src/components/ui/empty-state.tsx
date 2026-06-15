import { Logo } from "@/components/brand/logo";

export function EmptyState({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[var(--color-border)] bg-white/50 px-6 py-16 text-center">
      <div className="mb-4 opacity-90">
        <Logo size={56} />
      </div>
      <p className="text-base font-semibold text-[var(--color-foreground)]">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-[var(--color-muted-foreground)]">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
