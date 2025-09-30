import React, { useContext, useState } from 'react';
import { TaskContext } from '../context/TaskContext';

interface Task {
  id: number;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  assignee_keycloak_id?: string;
  project_id: number;
  reporter_keycloak_id?: string;
  tags?: string[];
  estimated_hours?: number;
  actual_hours?: number;
  created_at: string;
  updated_at: string;
}

interface TaskListProps {
  onTaskSelect: (task: Task) => void;
  onTaskEdit: (task: Task) => void;
  onTaskDelete: (taskId: number) => void;
  filter?: {
    status?: string[];
    priority?: string[];
  };
  searchQuery?: string;
  sortBy?: keyof Task;
  sortDirection?: 'asc' | 'desc';
  viewMode?: 'list' | 'kanban' | 'calendar';
}

export const TaskList: React.FC<TaskListProps> = ({
  onTaskSelect,
  onTaskEdit,
  onTaskDelete,
  filter,
  searchQuery,
  sortBy = 'created_at',
  sortDirection = 'desc',
  viewMode = 'list',
}) => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('TaskList must be used within a TaskProvider');
  }
  const { tasks, loading, error } = context;

  // Filter tasks based on props
  const filteredTasks = tasks.filter(task => {
    // Status filter
    if (filter?.status && filter.status.length > 0 && !filter.status.includes(task.status)) {
      return false;
    }

    // Priority filter
    if (filter?.priority && filter.priority.length > 0 && !filter.priority.includes(task.priority)) {
      return false;
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(query) ||
        (task.description && task.description.toLowerCase().includes(query))
      );
    }

    return true;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    const aValue = a[sortBy];
    const bValue = b[sortBy];

    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;

    let comparison = 0;
    if (aValue < bValue) comparison = -1;
    if (aValue > bValue) comparison = 1;

    return sortDirection === 'desc' ? -comparison : comparison;
  });

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Loading tasks...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800 font-medium">Error loading tasks</div>
        <div className="text-red-600 text-sm mt-1">{error.message}</div>
      </div>
    );
  }

  // Empty state
  if (sortedTasks.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg mb-2">No tasks found</div>
        <div className="text-gray-400 text-sm">
          {tasks.length === 0 ? 'Create your first task to get started' : 'Try adjusting your filters'}
        </div>
      </div>
    );
  }

  // Kanban view
  if (viewMode === 'kanban') {
    const columns = {
      todo: sortedTasks.filter(task => task.status === 'todo'),
      in_progress: sortedTasks.filter(task => task.status === 'in_progress'),
      done: sortedTasks.filter(task => task.status === 'done'),
    };

    return (
      <div className="flex space-x-6 overflow-x-auto">
        {Object.entries(columns).map(([status, columnTasks]) => (
          <div key={status} className="flex-shrink-0 w-80" data-testid={`kanban-column-${status}`}>
            <div className="bg-gray-100 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-4 capitalize">
                {status === 'in_progress' ? 'In Progress' : status === 'todo' ? 'To Do' : 'Done'}
              </h3>
              <div className="space-y-3">
                {columnTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onSelect={onTaskSelect}
                    onEdit={onTaskEdit}
                    onDelete={onTaskDelete}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // List view (default)
  return (
    <div className="space-y-2">
      {sortedTasks.map(task => (
        <TaskCard
          key={task.id}
          task={task}
          onSelect={onTaskSelect}
          onEdit={onTaskEdit}
          onDelete={onTaskDelete}
          variant="list"
        />
      ))}
    </div>
  );
};

interface TaskCardProps {
  task: Task;
  onSelect: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: number) => void;
  variant?: 'card' | 'list';
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onSelect, onEdit, onDelete, variant = 'card' }) => {
  const [showActions, setShowActions] = useState(false);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'todo': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div
      className={`bg-white border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer ${
        variant === 'list' ? 'flex items-center justify-between' : ''
      }`}
      data-testid={`task-item-${task.id}`}
      onClick={() => onSelect(task)}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={variant === 'list' ? 'flex-1' : ''}>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium text-gray-900 truncate">{task.title}</h3>
          <div className="flex space-x-2">
            <span className={`px-2 py-1 text-xs font-medium rounded border ${getPriorityColor(task.priority)}`}>
              {task.priority.toUpperCase()}
            </span>
            <span className={`px-2 py-1 text-xs font-medium rounded border ${getStatusColor(task.status)}`}>
              {task.status === 'in_progress' ? 'IN PROGRESS' : task.status.toUpperCase()}
            </span>
          </div>
        </div>

        {task.description && variant !== 'list' && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{task.description}</p>
        )}

        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-4">
            {task.due_date && (
              <span>Due: {formatDate(task.due_date)}</span>
            )}
            {task.estimated_hours && (
              <span>{task.estimated_hours}h estimated</span>
            )}
          </div>

          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {task.tags.slice(0, 3).map((tag, index) => (
                <span key={index} className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded">
                  {tag}
                </span>
              ))}
              {task.tags.length > 3 && (
                <span className="text-xs text-gray-400">+{task.tags.length - 3} more</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action buttons */}
      {showActions && (
        <div className="flex space-x-2 ml-4">
          <button
            data-testid={`edit-task-${task.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="Edit task"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            data-testid={`delete-task-${task.id}`}
            onClick={(e) => {
              e.stopPropagation();
              if (confirm('Are you sure you want to delete this task?')) {
                onDelete(task.id);
              }
            }}
            className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete task"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};