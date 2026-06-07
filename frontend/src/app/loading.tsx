import { Skeleton } from '@/shared/components/ui/skeleton';

export default function Loading() {
  return (
    <main className="grid h-dvh bg-app lg:grid-cols-[292px_minmax(0,1fr)]">
      <Skeleton className="hidden h-full rounded-none lg:block" />
      <div className="flex min-h-0 flex-col p-4 sm:p-6">
        <Skeleton className="h-12 w-48" />
        <div className="mx-auto mt-8 flex w-full max-w-4xl flex-1 flex-col gap-4">
          <Skeleton className="h-24 w-3/4" />
          <Skeleton className="ml-auto h-20 w-2/3" />
          <Skeleton className="h-32 w-4/5" />
        </div>
        <Skeleton className="mx-auto mt-4 h-16 w-full max-w-4xl" />
      </div>
    </main>
  );
}
