'use client';

export function TypingLoader() {
  return (
    <div className="premium-card flex max-w-[520px] items-center gap-3 rounded-xl p-4 text-zinc-600 dark:text-zinc-300">
      <div className="flex items-center gap-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <span key={index} className="h-2 w-2 animate-pulse rounded-full bg-cyan-500" style={{ animationDelay: `${index * 150}ms` }} />
        ))}
      </div>
      <div>
        <p className="text-sm font-medium text-zinc-950 dark:text-white">Assistant is working</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Retrieving context and generating a response.</p>
      </div>
    </div>
  );
}
