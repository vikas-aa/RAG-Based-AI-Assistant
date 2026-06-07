'use client';

export function TypingLoader() {
  return (
    <div className="flex items-center gap-3 rounded-3xl border border-slate-700/80 bg-slate-900/80 p-5 text-slate-300 shadow-glow">
      <div className="flex items-center gap-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <span key={index} className="h-2.5 w-2.5 animate-pulse rounded-full bg-sky-400/90" style={{ animationDelay: `${index * 150}ms` }} />
        ))}
      </div>
      <div>
        <p className="text-sm font-medium text-white">AI typing</p>
        <p className="text-xs text-slate-400">Streaming response is being generated.</p>
      </div>
    </div>
  );
}
