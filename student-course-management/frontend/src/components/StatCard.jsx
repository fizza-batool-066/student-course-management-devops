export default function StatCard({ title, value, subtitle, icon: Icon, color = 'indigo' }) {
  const palette = {
    indigo: {
      bg: 'bg-brand-50 dark:bg-brand-500/10',
      text: 'text-brand-600 dark:text-brand-400',
      ring: 'ring-brand-500/10',
    },
    emerald: {
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
      text: 'text-emerald-600 dark:text-emerald-400',
      ring: 'ring-emerald-500/10',
    },
    amber: {
      bg: 'bg-amber-50 dark:bg-amber-500/10',
      text: 'text-amber-600 dark:text-amber-400',
      ring: 'ring-amber-500/10',
    },
    sky: {
      bg: 'bg-sky-50 dark:bg-sky-500/10',
      text: 'text-sky-600 dark:text-sky-400',
      ring: 'ring-sky-500/10',
    },
  };

  const theme = palette[color] || palette.indigo;

  return (
    <div className="card p-5 hover:border-brand-300 dark:hover:border-brand-700/60 transition-all duration-200 group">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`p-3 rounded-xl ${theme.bg} ${theme.text} ring-1 ${theme.ring} shrink-0 group-hover:scale-105 transition-transform duration-200`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
