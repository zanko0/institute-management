export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-56 rounded-xl bg-slate-200/70 dark:bg-white/10" />
        <div className="h-4 w-80 rounded-lg bg-slate-200/50 dark:bg-white/5" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl glass-card" />
        ))}
      </div>

      <div className="h-80 rounded-2xl glass-card" />
    </div>
  )
}