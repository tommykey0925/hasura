import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Calendar,
  User,
  MessageCircle,
  Paperclip,
  MoreVertical,
  CheckCircle2,
  Circle,
  AlertCircle,
  Flag,
} from 'lucide-react';
import { clsx } from 'clsx';
import type { Task, TaskStatus, TaskPriority } from '../graphql/tasks.graphql';

interface TaskCardProps {
  task: Task;
  onStatusChange?: (taskId: number, status: TaskStatus) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (taskId: number) => void;
  className?: string;
  compact?: boolean;
}

const priorityConfig = {
  urgent: {
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-500/10',
    border: 'border-red-200 dark:border-red-500/20',
    gradient: 'from-red-500 to-pink-500',
    icon: AlertCircle,
  },
  high: {
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-500/10',
    border: 'border-orange-200 dark:border-orange-500/20',
    gradient: 'from-orange-500 to-yellow-500',
    icon: Flag,
  },
  medium: {
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    border: 'border-blue-200 dark:border-blue-500/20',
    gradient: 'from-blue-500 to-purple-500',
    icon: Circle,
  },
  low: {
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-500/10',
    border: 'border-green-200 dark:border-green-500/20',
    gradient: 'from-green-500 to-teal-500',
    icon: Circle,
  },
};

const statusConfig = {
  todo: {
    color: 'text-slate-600 dark:text-slate-400',
    bg: 'bg-slate-50 dark:bg-slate-500/10',
    icon: Circle,
  },
  in_progress: {
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-500/10',
    icon: Clock,
  },
  done: {
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-500/10',
    icon: CheckCircle2,
  },
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onStatusChange,
  onEdit,
  onDelete,
  className,
  compact = false,
}) => {
  const priority = priorityConfig[task.priority as TaskPriority];
  const status = statusConfig[task.status as TaskStatus];
  const StatusIcon = status.icon;
  const PriorityIcon = priority.icon;

  const isOverdue = task.due_date && new Date(task.due_date) < new Date();
  const isDueSoon = task.due_date &&
    new Date(task.due_date) <= new Date(Date.now() + 24 * 60 * 60 * 1000);

  const cardVariants = {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -20, scale: 0.95 },
    hover: { y: -4, scale: 1.02 },
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      whileHover="hover"
      className={clsx(
        'group relative',
        'bg-white dark:bg-slate-800/50',
        'border border-slate-200 dark:border-slate-700/50',
        'rounded-xl shadow-sm hover:shadow-md',
        'transition-all duration-300',
        'backdrop-blur-sm',
        'cursor-pointer',
        className
      )}
      style={{
        backgroundImage: `linear-gradient(135deg, transparent 0%, rgba(59, 130, 246, 0.02) 100%)`,
      }}
      onClick={() => onEdit?.(task)}
    >
      {/* Priority Indicator */}
      <div
        className={clsx(
          'absolute top-0 left-0 w-full h-1 rounded-t-xl',
          `bg-gradient-to-r ${priority.gradient}`
        )}
      />

      <div className={clsx('p-4', compact && 'p-3')}>
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2 flex-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const newStatus = task.status === 'done' ? 'todo' : 'done';
                onStatusChange?.(task.id, newStatus as TaskStatus);
              }}
              className={clsx(
                'flex-shrink-0 transition-all duration-200',
                status.color,
                'hover:scale-110'
              )}
            >
              <StatusIcon className="w-5 h-5" />
            </button>

            <div className="flex-1 min-w-0">
              <h3 className={clsx(
                'font-semibold text-slate-900 dark:text-slate-100',
                'truncate',
                compact ? 'text-sm' : 'text-base',
                task.status === 'done' && 'line-through opacity-60'
              )}>
                {task.title}
              </h3>

              {!compact && task.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                  {task.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 ml-2">
            {/* Priority Badge */}
            <div className={clsx(
              'flex items-center space-x-1 px-2 py-1 rounded-full',
              priority.bg,
              priority.border,
              'border'
            )}>
              <PriorityIcon className={clsx('w-3 h-3', priority.color)} />
              {!compact && (
                <span className={clsx('text-xs font-medium capitalize', priority.color)}>
                  {task.priority}
                </span>
              )}
            </div>

            {/* Actions Menu */}
            <button
              onClick={(e) => e.stopPropagation()}
              className={clsx(
                'p-1 rounded-lg opacity-0 group-hover:opacity-100',
                'hover:bg-slate-100 dark:hover:bg-slate-700/50',
                'transition-all duration-200',
                'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              )}
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tags */}
        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {task.tags.slice(0, compact ? 2 : 4).map((tag, index) => (
              <span
                key={index}
                className={clsx(
                  'px-2 py-1 rounded-md text-xs font-medium',
                  'bg-slate-100 dark:bg-slate-700/50',
                  'text-slate-600 dark:text-slate-400',
                  'border border-slate-200 dark:border-slate-600/30'
                )}
              >
                {tag}
              </span>
            ))}
            {task.tags.length > (compact ? 2 : 4) && (
              <span className="px-2 py-1 rounded-md text-xs font-medium text-slate-500 dark:text-slate-500">
                +{task.tags.length - (compact ? 2 : 4)}
              </span>
            )}
          </div>
        )}


        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center space-x-3">
            {/* Due Date */}
            {task.due_date && (
              <div className={clsx(
                'flex items-center space-x-1',
                isOverdue && 'text-red-600 dark:text-red-400',
                isDueSoon && !isOverdue && 'text-orange-600 dark:text-orange-400'
              )}>
                <Calendar className="w-3 h-3" />
                <span>
                  {new Date(task.due_date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            )}

            {/* Estimated Hours */}
            {task.estimated_hours && (
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{task.estimated_hours}h</span>
              </div>
            )}

            {/* Assignee */}
            {task.assignee_keycloak_id && (
              <div className="flex items-center space-x-1">
                <User className="w-3 h-3" />
                <span>Assigned</span>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {/* Comments Count */}
            <div className="flex items-center space-x-1">
              <MessageCircle className="w-3 h-3" />
              <span>0</span>
            </div>

            {/* Attachments Count */}
            <div className="flex items-center space-x-1">
              <Paperclip className="w-3 h-3" />
              <span>0</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hover Overlay */}
      <div className={clsx(
        'absolute inset-0 rounded-xl',
        'bg-gradient-to-br from-blue-500/5 to-purple-500/5',
        'opacity-0 group-hover:opacity-100',
        'transition-opacity duration-300',
        'pointer-events-none'
      )} />
    </motion.div>
  );
};