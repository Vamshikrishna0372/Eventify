import { Skeleton } from '@/components/ui/skeleton';

export function EventSkeleton() {
  return (
    <div className="bg-card rounded-2xl overflow-hidden border border-border">
      {/* Image Skeleton */}
      <Skeleton className="h-48 w-full" />

      {/* Content */}
      <div className="p-5 space-y-4">
        <Skeleton className="h-6 w-3/4" />
        
        <div className="space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-2 w-full" />
        </div>
      </div>
    </div>
  );
}

export function EventSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <EventSkeleton key={i} />
      ))}
    </div>
  );
}
