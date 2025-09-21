import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { debugTheme } from '../utils/themeDebug';
import { 
  Database, 
  BarChart3, 
  Users, 
  Terminal, 
  Shield, 
  HardDrive, 
  Settings,
  Menu,
  X,
  LogOut,
  User,
  Moon,
  Sun,
  ChevronDown
} from 'lucide-react';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });
  const { user, logout } = useAuth();
  const location = useLocation();

  const navigation = [
    { name: 'Dashboard', href: '/', icon: BarChart3 },
    { name: 'Databases', href: '/databases', icon: Database },
    { name: 'SQL Editor', href: '/sql', icon: Terminal },
    { name: 'Users', href: '/users', icon: Users },
    { name: 'Monitoring', href: '/monitoring', icon: Shield },
    { name: 'Backups', href: '/backups', icon: HardDrive },
    { name: 'Server Admin', href: '/server', icon: Settings },
  ];

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
    
    setTimeout(() => {
      debugTheme();
    }, 100);
  };

  const isActive = (href) => {
    if (href === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-dark-900">
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-dark-800 shadow-xl">
          <div className="flex items-center justify-between h-16 px-6 border-b border-dark-200 dark:border-dark-1000">
            <div className="flex items-center">
              <Database className="h-8 w-8 text-brand-600" />
              <span className="ml-2 text-xl font-bold text-dark-900 dark:text-white">ISQL</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`nav-link ${isActive(item.href) ? 'nav-link-active' : 'nav-link-inactive'}`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-grow bg-white dark:bg-dark-800 border-r border-dark-200 dark:border-dark-1000">
          <div className="flex items-center h-16 px-6 border-b border-dark-200 dark:border-dark-1000">
            <Database className="h-8 w-8 text-brand-600" />
            <span className="ml-2 text-xl font-bold text-dark-900 dark:text-white">ISQL</span>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`nav-link ${isActive(item.href) ? 'nav-link-active' : 'nav-link-inactive'}`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-dark-200 dark:border-dark-1000 p-4">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-brand-100 dark:bg-brand-900/20 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-brand-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark-900 dark:text-white truncate">
                  {user?.name || user?.email}
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400 truncate">
                  {user?.role === 2 ? 'Super Admin' : user?.role === 1 ? 'Admin' : 'User'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:pl-64">
        <div className="sticky top-0 z-40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-sm border-b border-dark-200 dark:border-dark-1000">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="ml-2 text-lg font-semibold text-dark-900 dark:text-white">
                {navigation.find(item => isActive(item.href))?.name || 'Dashboard'}
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              {/* Dark mode toggle */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('Theme button clicked');
                  toggleDarkMode();
                }}
                className="p-2 text-dark-400 hover:text-brand-500 dark:hover:text-brand-400 transition-colors rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                style={{ pointerEvents: 'auto', zIndex: 9999 }}
              >
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>

              <div className="relative">
                <button className="flex items-center space-x-2 p-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300 transition-colors">
                  <div className="w-6 h-6 bg-brand-100 dark:bg-brand-900/20 rounded-full flex items-center justify-center">
                    <User className="h-3 w-3 text-brand-600" />
                  </div>
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>

              {/* Logout button */}
              <button
                onClick={logout}
                className="p-2 text-dark-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                title="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <main className="flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;