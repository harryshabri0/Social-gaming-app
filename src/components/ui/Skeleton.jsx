import React from 'react';

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-800 rounded-2xl ${className}`}></div>
);

export const DashboardSkeleton = () => (
  <div className="p-4 lg:p-10 space-y-8">
    <div className="flex justify-between items-center mb-10">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-12 w-12 rounded-full" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <Skeleton className="w-full aspect-[1.58/1] rounded-[32px]" />
        <Skeleton className="h-64 w-full" />
      </div>
      <div className="space-y-8">
        <Skeleton className="h-48 w-full rounded-[32px]" />
        <Skeleton className="h-96 w-full rounded-[32px]" />
      </div>
    </div>
  </div>
);

export default Skeleton;