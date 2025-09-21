import React from 'react';
import { Loader2, Database } from 'lucide-react';

const LoadingSpinner = ({ text = 'Loading...', size = 'default', variant = 'default' }) => {
  const sizeClasses = {
    small: 'h-4 w-4',
    default: 'h-6 w-6',
    large: 'h-8 w-8',
    xl: 'h-12 w-12'
  };

  const textSizeClasses = {
    small: 'text-sm',
    default: 'text-base',
    large: 'text-lg',
    xl: 'text-xl'
  };

  if (variant === 'page') {
    return (
      <div className="min-h-screen bg-white dark:bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-100 dark:bg-brand-900/20 rounded-xl mb-4">
            <Database className="h-8 w-8 text-brand-600 animate-pulse" />
          </div>
          <h2 className="text-xl font-semibold text-dark-900 dark:text-white mb-2">ISQL</h2>
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className={`${sizeClasses[size]} text-brand-600 animate-spin`} />
            <span className={`${textSizeClasses[size]} text-dark-500 dark:text-dark-400`}>
              {text}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className="card">
        <div className="card-body">
          <div className="flex items-center justify-center space-x-3">
            <Loader2 className={`${sizeClasses[size]} text-brand-600 animate-spin`} />
            <span className={`${textSizeClasses[size]} text-dark-500 dark:text-dark-400`}>
              {text}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <div className="flex items-center space-x-2">
        <Loader2 className={`${sizeClasses[size]} text-brand-600 animate-spin`} />
        <span className={`${textSizeClasses[size]} text-dark-500 dark:text-dark-400`}>
          {text}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className={`${sizeClasses[size]} text-brand-600 animate-spin mb-3`} />
      <span className={`${textSizeClasses[size]} text-dark-500 dark:text-dark-400`}>
        {text}
      </span>
    </div>
  );
};

export default LoadingSpinner;