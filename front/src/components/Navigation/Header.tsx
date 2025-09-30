import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Bell,
  Settings,
  User,
  LogOut,
  Moon,
  Sun,
  ChevronDown,
  Plus,
  Filter,
  SortAsc,
  Grid3x3,
  List,
  Calendar,
} from 'lucide-react';
import { clsx } from 'clsx';

interface HeaderProps {
  sidebarCollapsed?: boolean;
  onToggleTheme?: () => void;
  isDarkMode?: boolean;
  userName?: string;
  userAvatar?: string;
  notifications?: number;
}

interface ViewMode {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const viewModes: ViewMode[] = [
  { id: 'list', label: 'List View', icon: List },
  { id: 'grid', label: 'Grid View', icon: Grid3x3 },
  { id: 'calendar', label: 'Calendar View', icon: Calendar },
];

export const Header: React.FC<HeaderProps> = ({
  sidebarCollapsed = false,
  onToggleTheme,
  isDarkMode = true,
  userName = 'John Doe',
  userAvatar,
  notifications = 3,
}) => {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeView, setActiveView] = useState('list');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header
      className={clsx(
        'w-full h-16',
        'bg-transparent',
        'transition-all duration-300'
      )}
    >
      <div className="flex items-center justify-between h-full px-6">
        {/* Left Side - Search and Actions */}
        <div className="flex items-center space-x-4">
          {/* Search Bar */}
          <motion.div
            className={clsx(
              'relative flex items-center',
              'transition-all duration-300',
              searchFocused ? 'w-80' : 'w-64'
            )}
          >
            <div className="absolute left-3 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Search tasks, projects, or team members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className={clsx(
                'w-full pl-10 pr-4 py-2.5 rounded-xl',
                'bg-slate-100 dark:bg-slate-800/50',
                'border border-slate-200 dark:border-slate-700/50',
                'focus:outline-none focus:ring-2 focus:ring-blue-500/20',
                'focus:border-blue-500/50',
                'text-slate-900 dark:text-slate-100',
                'placeholder-slate-500 dark:placeholder-slate-400',
                'transition-all duration-200'
              )}
            />

            {searchQuery && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-3 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700/50"
                onClick={() => setSearchQuery('')}
              >
                <Plus className="w-4 h-4 rotate-45 text-slate-400" />
              </motion.button>
            )}
          </motion.div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-2">
            <button
              className={clsx(
                'p-2.5 rounded-xl transition-all duration-200',
                'bg-blue-500 hover:bg-blue-600 text-white',
                'shadow-lg shadow-blue-500/25',
                'focus:outline-none focus:ring-2 focus:ring-blue-500/20',
                'group'
              )}
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
            </button>

            <button
              className={clsx(
                'p-2.5 rounded-xl transition-all duration-200',
                'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-700/50',
                'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100',
                'border border-slate-200 dark:border-slate-700/50',
                'focus:outline-none focus:ring-2 focus:ring-blue-500/20'
              )}
            >
              <Filter className="w-5 h-5" />
            </button>

            <button
              className={clsx(
                'p-2.5 rounded-xl transition-all duration-200',
                'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-700/50',
                'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100',
                'border border-slate-200 dark:border-slate-700/50',
                'focus:outline-none focus:ring-2 focus:ring-blue-500/20'
              )}
            >
              <SortAsc className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Center - View Mode Toggle */}
        <div className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl p-1">
          {viewModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setActiveView(mode.id)}
              className={clsx(
                'p-2 rounded-lg transition-all duration-200',
                'flex items-center space-x-2',
                activeView === mode.id
                  ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              )}
            >
              <mode.icon className="w-4 h-4" />
              <span className="text-sm font-medium hidden sm:block">{mode.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Right Side - Notifications and User Menu */}
        <div className="flex items-center space-x-3">
          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className={clsx(
              'p-2.5 rounded-xl transition-all duration-200',
              'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-700/50',
              'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100',
              'border border-slate-200 dark:border-slate-700/50',
              'focus:outline-none focus:ring-2 focus:ring-blue-500/20'
            )}
          >
            {isDarkMode ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          {/* Notifications */}
          <button
            className={clsx(
              'relative p-2.5 rounded-xl transition-all duration-200',
              'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-700/50',
              'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100',
              'border border-slate-200 dark:border-slate-700/50',
              'focus:outline-none focus:ring-2 focus:ring-blue-500/20'
            )}
          >
            <Bell className="w-5 h-5" />
            {notifications > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
              >
                <span className="text-xs font-medium text-white">
                  {notifications > 9 ? '9+' : notifications}
                </span>
              </motion.div>
            )}
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className={clsx(
                'flex items-center space-x-3 p-2 rounded-xl transition-all duration-200',
                'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-700/50',
                'border border-slate-200 dark:border-slate-700/50',
                'focus:outline-none focus:ring-2 focus:ring-blue-500/20',
                isUserMenuOpen && 'bg-slate-200 dark:bg-slate-700/50'
              )}
            >
              <div className="flex items-center space-x-2">
                {userAvatar ? (
                  <img
                    src={userAvatar}
                    alt={userName}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-white" />
                  </div>
                )}
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {userName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Project Manager
                  </p>
                </div>
              </div>
              <ChevronDown className={clsx(
                'w-4 h-4 text-slate-400 transition-transform',
                isUserMenuOpen && 'rotate-180'
              )} />
            </button>

            {/* User Dropdown Menu */}
            <AnimatePresence>
              {isUserMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className={clsx(
                    'absolute right-0 top-12 w-64 mt-2',
                    'bg-white dark:bg-slate-800',
                    'border border-slate-200 dark:border-slate-700/50',
                    'rounded-xl shadow-xl shadow-slate-900/10',
                    'backdrop-blur-xl',
                    'overflow-hidden'
                  )}
                >
                  {/* User Info */}
                  <div className="p-4 border-b border-slate-200 dark:border-slate-700/50">
                    <div className="flex items-center space-x-3">
                      {userAvatar ? (
                        <img
                          src={userAvatar}
                          alt={userName}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-white" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {userName}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          john.doe@company.com
                        </p>
                        <div className="flex items-center space-x-1 mt-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-xs text-green-600 dark:text-green-400">Online</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="p-2">
                    {[
                      { icon: User, label: 'Profile', description: 'Manage your account' },
                      { icon: Settings, label: 'Settings', description: 'Preferences & privacy' },
                      { icon: Bell, label: 'Notifications', description: 'Configure alerts' },
                    ].map((item, index) => (
                      <button
                        key={index}
                        className={clsx(
                          'w-full p-3 rounded-lg transition-all duration-200',
                          'flex items-center space-x-3',
                          'hover:bg-slate-100 dark:hover:bg-slate-700/50',
                          'text-left group'
                        )}
                      >
                        <item.icon className="w-5 h-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {item.label}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Logout */}
                  <div className="p-2 border-t border-slate-200 dark:border-slate-700/50">
                    <button
                      className={clsx(
                        'w-full p-3 rounded-lg transition-all duration-200',
                        'flex items-center space-x-3',
                        'hover:bg-red-50 dark:hover:bg-red-500/10',
                        'text-red-600 dark:text-red-400',
                        'group'
                      )}
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="text-sm font-medium">Sign Out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};