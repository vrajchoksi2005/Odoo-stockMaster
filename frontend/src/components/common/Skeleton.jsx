import React from 'react';

const Skeleton = ({ 
  width = 'w-full', 
  height = 'h-4', 
  className = '',
  circle = false,
}) => {
  return (
    <div
      className={`${circle ? 'rounded-full' : 'rounded'} shimmer-bg ${width} ${height} ${className}`}
    />
  );
};

export const SkeletonCard = () => (
  <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
    <div className="flex items-center space-x-4 mb-4">
      <Skeleton circle width="w-12" height="h-12" />
      <div className="flex-1">
        <Skeleton width="w-3/4" height="h-4" className="mb-2" />
        <Skeleton width="w-1/2" height="h-3" />
      </div>
    </div>
    <Skeleton width="w-full" height="h-20" />
  </div>
);

export const SkeletonTable = ({ rows = 5 }) => (
  <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
    <div className="p-4 border-b border-gray-200">
      <Skeleton width="w-1/4" height="h-6" />
    </div>
    {[...Array(rows)].map((_, index) => (
      <div key={index} className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <Skeleton width="w-1/4" height="h-4" />
          <Skeleton width="w-1/6" height="h-4" />
          <Skeleton width="w-1/6" height="h-4" />
          <Skeleton width="w-1/6" height="h-4" />
          <Skeleton width="w-1/12" height="h-4" />
        </div>
      </div>
    ))}
  </div>
);

export default Skeleton;
