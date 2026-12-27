export default function Badge({ children, variant = 'indigo' }) {
  const variants = {
    indigo: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 border-brand-200/70 dark:border-brand-500/20',
    emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-500/20',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 border-amber-200/70 dark:border-amber-500/20',
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300 border-rose-200/70 dark:border-rose-500/20',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        variants[variant] || variants.indigo
      }`}
    >
      {children}
    </span>
  );
}
