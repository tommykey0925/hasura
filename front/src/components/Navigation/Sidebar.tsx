import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  CheckSquare,
  Calendar,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Bell,
  Search,
  Filter,
  BarChart3
} from 'lucide-react';
import { clsx } from 'clsx';

interface SidebarProps {
  isCollapsed?: boolean;
  onCollapse?: (collapsed: boolean) => void;
  currentPath?: string;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  badge?: number;
  subItems?: NavItem[];
}

const navigationItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    path: '/dashboard',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: CheckSquare,
    path: '/tasks',
    badge: 12,
    subItems: [
      { id: 'my-tasks', label: 'My Tasks', icon: CheckSquare, path: '/tasks/my' },
      { id: 'assigned', label: 'Assigned to Me', icon: Users, path: '/tasks/assigned' },
      { id: 'completed', label: 'Completed', icon: CheckSquare, path: '/tasks/completed' },
    ],
  },
  {
    id: 'calendar',
    label: 'Calendar',
    icon: Calendar,
    path: '/calendar',
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: BarChart3,
    path: '/projects',
    badge: 3,
  },
  {
    id: 'team',
    label: 'Team',
    icon: Users,
    path: '/team',
  },
];

const quickActions = [
  { id: 'new-task', label: 'New Task', icon: Plus },
  { id: 'notifications', label: 'Notifications', icon: Bell, badge: 5 },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'filters', label: 'Filters', icon: Filter },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed = false,
  onCollapse,
  currentPath = '/dashboard',
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['tasks']));

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const sidebarVariants = {
    expanded: { width: '280px' },
    collapsed: { width: '80px' },
  };

  const itemVariants = {
    expanded: { opacity: 1, x: 0 },
    collapsed: { opacity: 0, x: -10 },
  };

  return (
    <motion.aside
      variants={sidebarVariants}
      animate={isCollapsed ? 'collapsed' : 'expanded'}
      className={clsx(
        'h-full w-full',
        'bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900',
        'border-r border-slate-700/50',
        'flex flex-col',
        'shadow-2xl shadow-slate-900/20',
        'overflow-hidden'
      )}
      style={{ backdropFilter: 'blur(20px)' }}
    >
      {/* Header */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                variants={itemVariants}
                initial="collapsed"
                animate="expanded"
                exit="collapsed"
                className="flex items-center space-x-3"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <CheckSquare className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">Tasker</h1>
                  <p className="text-xs text-slate-400">Project Management</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={() => onCollapse?.(!isCollapsed)}
            className={clsx(
              'p-2 rounded-lg transition-all duration-200',
              'hover:bg-slate-700/50 text-slate-400 hover:text-white',
              'focus:outline-none focus:ring-2 focus:ring-blue-500/20'
            )}
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-b border-slate-700/30">
        <AnimatePresence>
          {!isCollapsed && (
            <motion.p
              variants={itemVariants}
              initial="collapsed"
              animate="expanded"
              exit="collapsed"
              className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3"
            >
              Quick Actions
            </motion.p>
          )}
        </AnimatePresence>

        <div className={clsx(
          'grid gap-2',
          isCollapsed ? 'grid-cols-1' : 'grid-cols-2'
        )}>
          {quickActions.map((action) => (
            <button
              key={action.id}
              className={clsx(
                'relative p-3 rounded-xl transition-all duration-200',
                'bg-slate-800/50 hover:bg-slate-700/50',
                'border border-slate-700/30 hover:border-slate-600/50',
                'group flex items-center justify-center',
                !isCollapsed && 'flex-col space-y-1'
              )}
            >
              <action.icon className={clsx(
                'text-slate-400 group-hover:text-white transition-colors',
                isCollapsed ? 'w-5 h-5' : 'w-4 h-4'
              )} />

              {action.badge && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs font-medium text-white">{action.badge}</span>
                </div>
              )}

              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    variants={itemVariants}
                    initial="collapsed"
                    animate="expanded"
                    exit="collapsed"
                    className="text-xs font-medium text-slate-300 group-hover:text-white"
                  >
                    {action.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        <AnimatePresence>
          {!isCollapsed && (
            <motion.p
              variants={itemVariants}
              initial="collapsed"
              animate="expanded"
              exit="collapsed"
              className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4"
            >
              Navigation
            </motion.p>
          )}
        </AnimatePresence>

        {navigationItems.map((item) => (
          <div key={item.id}>
            <button
              onClick={() => item.subItems && toggleExpanded(item.id)}
              className={clsx(
                'w-full p-3 rounded-xl transition-all duration-200',
                'flex items-center group relative',
                currentPath === item.path
                  ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30'
                  : 'hover:bg-slate-700/50 border border-transparent hover:border-slate-600/30',
                !isCollapsed ? 'justify-between' : 'justify-center'
              )}
            >
              <div className="flex items-center space-x-3">
                <item.icon className={clsx(
                  'transition-colors',
                  currentPath === item.path
                    ? 'text-blue-400'
                    : 'text-slate-400 group-hover:text-white',
                  'w-5 h-5'
                )} />

                <AnimatePresence>
                  {!isCollapsed && (
                    <motion.span
                      variants={itemVariants}
                      initial="collapsed"
                      animate="expanded"
                      exit="collapsed"
                      className={clsx(
                        'font-medium transition-colors',
                        currentPath === item.path
                          ? 'text-blue-300'
                          : 'text-slate-300 group-hover:text-white'
                      )}
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <AnimatePresence>
                {!isCollapsed && (
                  <motion.div
                    variants={itemVariants}
                    initial="collapsed"
                    animate="expanded"
                    exit="collapsed"
                    className="flex items-center space-x-2"
                  >
                    {item.badge && (
                      <span className="px-2 py-1 text-xs font-medium bg-blue-500/20 text-blue-300 rounded-full">
                        {item.badge}
                      </span>
                    )}

                    {item.subItems && (
                      <ChevronRight className={clsx(
                        'w-4 h-4 text-slate-400 transition-transform',
                        expandedItems.has(item.id) && 'rotate-90'
                      )} />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </button>

            {/* Sub Items */}
            <AnimatePresence>
              {!isCollapsed && item.subItems && expandedItems.has(item.id) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="ml-8 mt-2 space-y-1 overflow-hidden"
                >
                  {item.subItems.map((subItem) => (
                    <button
                      key={subItem.id}
                      className={clsx(
                        'w-full p-2 rounded-lg transition-all duration-200',
                        'flex items-center space-x-3 group',
                        currentPath === subItem.path
                          ? 'bg-blue-500/10 text-blue-300'
                          : 'text-slate-400 hover:text-white hover:bg-slate-700/30'
                      )}
                    >
                      <subItem.icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{subItem.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </nav>

      {/* Settings */}
      <div className="p-4 border-t border-slate-700/30">
        <button
          className={clsx(
            'w-full p-3 rounded-xl transition-all duration-200',
            'flex items-center group',
            'hover:bg-slate-700/50 border border-transparent hover:border-slate-600/30',
            !isCollapsed ? 'space-x-3' : 'justify-center'
          )}
        >
          <Settings className="w-5 h-5 text-slate-400 group-hover:text-white" />

          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                variants={itemVariants}
                initial="collapsed"
                animate="expanded"
                exit="collapsed"
                className="font-medium text-slate-300 group-hover:text-white"
              >
                Settings
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
};