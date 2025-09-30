import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { Plus, Filter, Search, LayoutGrid, List, Calendar } from 'lucide-react';
import { TaskList } from './TaskList';
import { TaskForm } from './TaskForm';
import { TaskCard } from './TaskCard';
import { Sidebar } from './Navigation/Sidebar';
import { Header } from './Navigation/Header';
import { LoadingSpinner } from './Loading/LoadingSpinner';
import { TaskContext } from '../context/TaskContext';
import { clsx } from 'clsx';
import type { Task, TaskStatus, TaskPriority } from '../graphql/tasks.graphql';

export const TaskDashboard: React.FC = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('TaskDashboard must be used within a TaskProvider');
  }
  const { tasks, createTask, updateTask, deleteTask, loading, error } = context;

  // UI State
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid' | 'kanban'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority[]>([]);

  // Handlers
  const handleCreateTask = async (taskData: Partial<Task>) => {
    try {
      await createTask(taskData);
      setShowCreateForm(false);
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleUpdateTask = async (taskData: Partial<Task>) => {
    try {
      if (editingTask?.id) {
        await updateTask(editingTask.id, taskData);
        setEditingTask(null);
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    try {
      await deleteTask(taskId);
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const handleStatusChange = async (taskId: number, status: TaskStatus) => {
    try {
      await updateTask(taskId, { status });
    } catch (error) {
      console.error('Failed to update task status:', error);
    }
  };

  // Filter and search tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = !searchQuery ||
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter.length === 0 ||
      statusFilter.includes(task.status as TaskStatus);

    const matchesPriority = priorityFilter.length === 0 ||
      priorityFilter.includes(task.priority as TaskPriority);

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Task statistics
  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
    overdue: tasks.filter(t => t.due_date && new Date(t.due_date) < new Date()).length,
  };

  return (
    <div className={clsx('min-h-screen', isDarkMode && 'dark')}>
      <div className="flex h-screen bg-slate-50 dark:bg-slate-900 relative overflow-hidden">
        {/* Sidebar */}
        <div className={clsx(
          'fixed left-0 top-0 h-full z-30 transition-all duration-300',
          sidebarCollapsed ? 'w-20' : 'w-72'
        )}>
          <Sidebar
            isCollapsed={sidebarCollapsed}
            onCollapse={setSidebarCollapsed}
            currentPath="/dashboard"
          />
        </div>

        {/* Main Content */}
        <div
          className={clsx(
            'flex-1 flex flex-col transition-all duration-300 min-h-screen',
            sidebarCollapsed ? 'ml-20' : 'ml-72'
          )}
        >
          {/* Header */}
          <div className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
            <Header
              sidebarCollapsed={sidebarCollapsed}
              onToggleTheme={() => setIsDarkMode(!isDarkMode)}
              isDarkMode={isDarkMode}
              userName="John Doe"
              notifications={3}
            />
          </div>

          {/* Main Dashboard Content */}
          <main className="flex-1 p-6 overflow-auto bg-slate-50 dark:bg-slate-900">
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Dashboard Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                    Task Dashboard
                  </h1>
                  <p className="text-slate-600 dark:text-slate-400 mt-1">
                    Manage your tasks and track progress
                  </p>
                </div>

                <button
                  onClick={() => setShowCreateForm(true)}
                  className={clsx(
                    'flex items-center space-x-2 px-6 py-3 rounded-xl',
                    'bg-gradient-to-r from-blue-500 to-purple-600',
                    'text-white font-medium',
                    'shadow-lg shadow-blue-500/25',
                    'hover:shadow-xl hover:shadow-blue-500/30',
                    'transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-blue-500/20'
                  )}
                >
                  <Plus className="w-5 h-5" />
                  <span>Create New Task</span>
                </button>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Tasks', value: stats.total, color: 'blue', icon: '📋' },
                  { label: 'To Do', value: stats.todo, color: 'slate', icon: '⏳' },
                  { label: 'In Progress', value: stats.inProgress, color: 'orange', icon: '🔄' },
                  { label: 'Done', value: stats.done, color: 'green', icon: '✅' },
                  { label: 'Overdue', value: stats.overdue, color: 'red', icon: '⚠️' },
                ].map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={clsx(
                      'p-6 rounded-xl',
                      'bg-white dark:bg-slate-800/50',
                      'border border-slate-200 dark:border-slate-700/50',
                      'shadow-sm hover:shadow-md',
                      'transition-all duration-200'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                          {stat.label}
                        </p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                          {stat.value}
                        </p>
                      </div>
                      <div className="text-2xl">{stat.icon}</div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Filters and View Controls */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search tasks..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={clsx(
                        'pl-10 pr-4 py-2 rounded-lg w-64',
                        'bg-white dark:bg-slate-800/50',
                        'border border-slate-200 dark:border-slate-700/50',
                        'focus:outline-none focus:ring-2 focus:ring-blue-500/20',
                        'text-slate-900 dark:text-slate-100',
                        'placeholder-slate-500'
                      )}
                    />
                  </div>

                  {/* Filter Button */}
                  <button
                    className={clsx(
                      'flex items-center space-x-2 px-4 py-2 rounded-lg',
                      'bg-white dark:bg-slate-800/50',
                      'border border-slate-200 dark:border-slate-700/50',
                      'hover:bg-slate-50 dark:hover:bg-slate-700/50',
                      'text-slate-700 dark:text-slate-300',
                      'transition-all duration-200'
                    )}
                  >
                    <Filter className="w-4 h-4" />
                    <span>Filter</span>
                  </button>
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800/50 rounded-lg p-1">
                  {[
                    { mode: 'grid', icon: LayoutGrid, label: 'Grid' },
                    { mode: 'list', icon: List, label: 'List' },
                    { mode: 'kanban', icon: Calendar, label: 'Kanban' },
                  ].map(({ mode, icon: Icon, label }) => (
                    <button
                      key={mode}
                      onClick={() => setViewMode(mode as any)}
                      className={clsx(
                        'flex items-center space-x-2 px-3 py-2 rounded-md transition-all duration-200',
                        viewMode === mode
                          ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium hidden sm:block">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Task Content */}
              <div className="min-h-96">
                {loading ? (
                  <div className="flex items-center justify-center h-64">
                    <LoadingSpinner size="lg" text="Loading tasks..." />
                  </div>
                ) : error ? (
                  <div className="flex flex-col items-center justify-center h-64 space-y-4">
                    <div className="text-red-500 text-6xl">⚠️</div>
                    <div className="text-center">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        Error loading tasks
                      </h3>
                      <p className="text-slate-600 dark:text-slate-400">
                        {error?.message || 'Failed to fetch tasks. Please check your connection.'}
                      </p>
                      <div className="flex space-x-3 mt-4">
                        <button
                          onClick={() => {
                            context.recoverFromError();
                          }}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                          Retry
                        </button>
                        <button
                          onClick={() => {
                            window.location.reload();
                          }}
                          className="px-4 py-2 bg-slate-500 text-white rounded-lg hover:bg-slate-600 transition-colors"
                        >
                          Reload Page
                        </button>
                      </div>
                    </div>
                  </div>
                ) : filteredTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 space-y-4">
                    <div className="text-slate-400 text-6xl">📝</div>
                    <div className="text-center">
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                        No tasks found
                      </h3>
                      <p className="text-slate-600 dark:text-slate-400">
                        {searchQuery || statusFilter.length || priorityFilter.length
                          ? 'Try adjusting your filters or search query.'
                          : 'Create your first task to get started!'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    {viewMode === 'grid' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 lg:gap-6">
                        {filteredTasks.map((task, index) => (
                          <motion.div
                            key={task.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <TaskCard
                              task={task}
                              onStatusChange={handleStatusChange}
                              onEdit={setEditingTask}
                              onDelete={handleDeleteTask}
                            />
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {viewMode === 'list' && (
                      <TaskList
                        tasks={filteredTasks}
                        onEdit={setEditingTask}
                        onDelete={handleDeleteTask}
                        onStatusChange={handleStatusChange}
                      />
                    )}

                    {viewMode === 'kanban' && (
                      <div className="text-center py-12">
                        <p className="text-slate-600 dark:text-slate-400">
                          Kanban view coming soon...
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Create Task Modal */}
      <TaskForm
        isOpen={showCreateForm}
        onSubmit={handleCreateTask}
        onCancel={() => setShowCreateForm(false)}
        mode="create"
      />

      {/* Edit Task Modal */}
      <TaskForm
        task={editingTask || undefined}
        isOpen={!!editingTask}
        onSubmit={handleUpdateTask}
        onCancel={() => setEditingTask(null)}
        mode="edit"
      />
    </div>
  );
};