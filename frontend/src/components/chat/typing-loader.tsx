'use client';

export function TypingLoader() {
  return (
    <div className="mx-auto flex w-full max-w-4xl items-center gap-3 rounded-lg border border-zinc-200 bg-white/80 p-4 text-zinc-600 shadow-sm dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: 3 }).map((_, index) => (
          <span
            key={index}
            className="h-2 w-2 animate-pulse rounded-full bg-teal-500"
            style={{ animationDelay: `${index * 140}ms` }}
          />
        ))}
      </div>
      <p className="text-sm">Thinking through your request</p>
    </div>
  );
}
