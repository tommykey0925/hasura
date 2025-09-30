import React from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';

interface LoadingSkeletonProps {
  lines?: number;
  avatar?: boolean;
  width?: string | number;
  height?: string | number;
  className?: string;
  variant?: 'card' | 'list' | 'text' | 'custom';
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  lines = 3,
  avatar = false,
  width = '100%',
  height = '1rem',
  className,
  variant = 'text',
}) => {
  const shimmer = {
    animate: {
      backgroundPosition: ['200% 0%', '-200% 0%'],
    },
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'linear' as const,
    },
  };

  const skeletonClass = clsx(
    'bg-gradient-to-r from-slate-200 via-slate-300 to-slate-200',
    'dark:from-slate-700 dark:via-slate-600 dark:to-slate-700',
    'bg-[length:400%_100%]',
    'rounded-lg'
  );

  if (variant === 'card') {
    return (
      <div className={clsx('space-y-4 p-4', className)}>
        {/* Header */}
        <div className="flex items-center space-x-3">
          {avatar && (
            <motion.div
              {...shimmer}
              className={clsx(skeletonClass, 'w-10 h-10 rounded-full')}
            />
          )}
          <div className="flex-1 space-y-2">
            <motion.div
              {...shimmer}
              className={clsx(skeletonClass, 'h-4 w-3/4')}
            />
            <motion.div
              {...shimmer}
              className={clsx(skeletonClass, 'h-3 w-1/2')}
            />
          </div>
        </div>

        {/* Content Lines */}
        <div className="space-y-2">
          {Array.from({ length: lines }).map((_, i) => (
            <motion.div
              key={i}
              {...shimmer}
              className={clsx(
                skeletonClass,
                'h-3',
                i === lines - 1 ? 'w-2/3' : 'w-full'
              )}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="flex space-x-2 pt-2">
          <motion.div
            {...shimmer}
            className={clsx(skeletonClass, 'h-8 w-20')}
          />
          <motion.div
            {...shimmer}
            className={clsx(skeletonClass, 'h-8 w-16')}
          />
        </div>
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className={clsx('space-y-3', className)}>
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className="flex items-center space-x-3">
            <motion.div
              {...shimmer}
              className={clsx(skeletonClass, 'w-8 h-8 rounded-full')}
            />
            <div className="flex-1 space-y-2">
              <motion.div
                {...shimmer}
                className={clsx(skeletonClass, 'h-4 w-3/4')}
              />
              <motion.div
                {...shimmer}
                className={clsx(skeletonClass, 'h-3 w-1/2')}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Text variant (default)
  return (
    <div className={clsx('space-y-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <motion.div
          key={i}
          {...shimmer}
          className={clsx(
            skeletonClass,
            i === lines - 1 ? 'w-2/3' : 'w-full'
          )}
          style={{
            width: typeof width === 'number' ? `${width}px` : width,
            height: typeof height === 'number' ? `${height}px` : height,
          }}
        />
      ))}
    </div>
  );
};