import React, { useState, useContext, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  Clock,
  User,
  Tag,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Save,
  Plus,
  Minus,
} from 'lucide-react';
import { clsx } from 'clsx';
import { TaskContext } from '../context/TaskContext';
import type { Task, TaskStatus, TaskPriority } from '../graphql/tasks.graphql';

interface TaskFormProps {
  task?: Task;
  isOpen?: boolean;
  onSubmit: (task: Omit<Task, 'id' | 'status' | 'created_at' | 'updated_at'>) => void;
  onCancel: () => void;
  mode?: 'create' | 'edit';
}

export const TaskForm: React.FC<TaskFormProps> = ({
  task,
  isOpen = true,
  onSubmit,
  onCancel,
  mode = task ? 'edit' : 'create'
}) => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('TaskForm must be used within a TaskProvider');
  }
  const { loading, validateTask } = context;

  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium' as const,
    project_id: task?.project_id || 1,
    due_date: task?.due_date || '',
    assignee_keycloak_id: task?.assignee_keycloak_id || '',
    tags: task?.tags || [],
    estimated_hours: task?.estimated_hours || undefined,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isValidating, setIsValidating] = useState(false);

  // Real-time validation
  useEffect(() => {
    const validateForm = async () => {
      if (formData.title.trim() === '') {
        setErrors(prev => ({ ...prev, title: 'Title is required' }));
        return;
      }

      if (validateTask) {
        setIsValidating(true);
        try {
          const validation = await validateTask(formData, {
            userKeycloakId: 'current-user',
            validationMode: task ? 'update' : 'create',
          });

          const newErrors: Record<string, string> = {};
          validation.errors?.forEach(error => {
            newErrors[error.field] = error.message;
          });
          setErrors(newErrors);
        } catch (error) {
          console.error('Validation error:', error);
        } finally {
          setIsValidating(false);
        }
      }
    };

    const timeoutId = setTimeout(validateForm, 300); // Debounce validation
    return () => clearTimeout(timeoutId);
  }, [formData, validateTask, task]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (Object.keys(errors).length === 0 && formData.title.trim()) {
      onSubmit(formData);
    }
  };

  const handleChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTagsChange = (tagsString: string) => {
    const tags = tagsString.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    handleChange('tags', tags);
  };

  const isSubmitDisabled = loading || isValidating || Object.keys(errors).length > 0 || !formData.title.trim();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', backdropFilter: 'blur(8px)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={clsx(
              'w-full max-w-2xl max-h-[90vh] overflow-y-auto',
              'bg-white dark:bg-slate-800',
              'rounded-2xl shadow-2xl',
              'border border-slate-200 dark:border-slate-700'
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {mode === 'create' ? 'Create New Task' : 'Edit Task'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {mode === 'create' ? 'Add a new task to your project' : 'Update task details'}
                </p>
              </div>
              <button
                onClick={onCancel}
                className={clsx(
                  'p-2 rounded-xl transition-all duration-200',
                  'hover:bg-slate-100 dark:hover:bg-slate-700',
                  'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                )}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Task Title *
          </label>
          <div className="relative">
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              className={clsx(
                'w-full px-4 py-3 rounded-xl',
                'bg-slate-50 dark:bg-slate-700/50',
                'border border-slate-200 dark:border-slate-600',
                'focus:outline-none focus:ring-2 focus:ring-blue-500/20',
                'focus:border-blue-500 dark:focus:border-blue-400',
                'text-slate-900 dark:text-slate-100',
                'placeholder-slate-400',
                'transition-all duration-200',
                errors.title && 'border-red-500 focus:border-red-500'
              )}
              placeholder="Enter task title..."
            />
            {errors.title && (
              <div className="flex items-center space-x-1 mt-1 text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">{errors.title}</span>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            rows={4}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter task description"
          />
          {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
        </div>

        {/* Priority */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
            Priority *
          </label>
          <select
            id="priority"
            value={formData.priority}
            onChange={(e) => handleChange('priority', e.target.value as typeof formData.priority)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.priority ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          {errors.priority && <p className="text-red-500 text-sm mt-1">{errors.priority}</p>}
        </div>

        {/* Due Date */}
        <div>
          <label htmlFor="due_date" className="block text-sm font-medium text-gray-700 mb-1">
            Due Date
          </label>
          <input
            id="due_date"
            type="datetime-local"
            value={formData.due_date ? formData.due_date.slice(0, 16) : ''}
            onChange={(e) => handleChange('due_date', e.target.value ? e.target.value + ':00Z' : '')}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.due_date ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.due_date && <p className="text-red-500 text-sm mt-1">{errors.due_date}</p>}
        </div>

        {/* Assignee */}
        <div>
          <label htmlFor="assignee_keycloak_id" className="block text-sm font-medium text-gray-700 mb-1">
            Assignee
          </label>
          <input
            id="assignee_keycloak_id"
            type="text"
            value={formData.assignee_keycloak_id}
            onChange={(e) => handleChange('assignee_keycloak_id', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.assignee_keycloak_id ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter assignee ID"
          />
          {errors.assignee_keycloak_id && (
            <p className="text-red-500 text-sm mt-1">{errors.assignee_keycloak_id}</p>
          )}
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
            Tags
          </label>
          <input
            id="tags"
            type="text"
            value={formData.tags.join(', ')}
            onChange={(e) => handleTagsChange(e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.tags ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter tags separated by commas"
          />
          {errors.tags && <p className="text-red-500 text-sm mt-1">{errors.tags}</p>}
        </div>

        {/* Estimated Hours */}
        <div>
          <label htmlFor="estimated_hours" className="block text-sm font-medium text-gray-700 mb-1">
            Estimated Hours
          </label>
          <input
            id="estimated_hours"
            type="number"
            min="0"
            max="1000"
            value={formData.estimated_hours || ''}
            onChange={(e) => handleChange('estimated_hours', e.target.value ? parseInt(e.target.value) : undefined)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.estimated_hours ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter estimated hours"
          />
          {errors.estimated_hours && <p className="text-red-500 text-sm mt-1">{errors.estimated_hours}</p>}
        </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={onCancel}
                  className={clsx(
                    'px-6 py-3 rounded-xl font-medium',
                    'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600',
                    'text-slate-700 dark:text-slate-300',
                    'border border-slate-200 dark:border-slate-600',
                    'transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-slate-500/20'
                  )}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitDisabled}
                  className={clsx(
                    'px-6 py-3 rounded-xl font-medium',
                    'bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300',
                    'text-white',
                    'transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-blue-500/20',
                    'flex items-center space-x-2',
                    isSubmitDisabled && 'cursor-not-allowed'
                  )}
                >
                  {loading || isValidating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>{mode === 'create' ? 'Create Task' : 'Save Changes'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};