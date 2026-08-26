import React from 'react';

export const SkeletonBoardCard: React.FC = () => {
  return (
    <div className="glass-panel rounded-2xl p-4 border border-white/10 space-y-3.5 animate-pulse">
      {/* Board Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl skeleton-shimmer" />
          <div className="w-24 h-4 rounded-md skeleton-shimmer" />
        </div>
        <div className="w-6 h-6 rounded-lg skeleton-shimmer" />
      </div>

      {/* Bookmark items skeleton */}
      <div className="space-y-2 pt-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center space-x-3 p-2.5 rounded-xl bg-white/5 border border-white/5">
            <div className="w-6 h-6 rounded-lg skeleton-shimmer shrink-0" />
            <div className="flex-1 space-y-1.5 min-w-0">
              <div className="w-28 h-3.5 rounded skeleton-shimmer" />
              <div className="w-40 h-2.5 rounded skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonBoardCard key={i} />
      ))}
    </div>
  );
};
