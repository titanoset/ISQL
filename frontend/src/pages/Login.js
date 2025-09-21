import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/useAuth';
import { 
  Database, 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff,
  AlertCircle,
  CheckCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [isFirstAdmin, setIsFirstAdmin] = useState(false);
  const { login, register, createFirstAdmin, clearAllData } = useAuth();
  
  const { register: registerForm, handleSubmit, formState: { errors }, reset } = useForm();

  const onSubmit = async (data) => {
    try {
      let result;
      if (isFirstAdmin) {
        result = await createFirstAdmin(data.email, data.password, data.name);
      } else if (isLogin) {
        result = await login(data.email, data.password);
      } else {
        result = await register(data.email, data.password, data.name);
      }

      if (result.success) {
        toast.success(isFirstAdmin ? 'Super admin created successfully!' : 
                     isLogin ? 'Welcome back!' : 'Account created successfully!');
      } else {
        toast.error(result.error || 'Authentication failed');
      }
    } catch (error) {
      console.error('Auth error:', error);
      toast.error('Authentication failed');
    }
  };

  const handleClearData = () => {
    clearAllData();
    toast.success('All data cleared');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-blue-50 dark:from-dark-900 dark:to-dark-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-600 rounded-xl mb-4">
            <Database className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-dark-900 dark:text-white">ISQL</h1>
          <p className="text-sm text-dark-500 dark:text-dark-400 mt-1">
            MariaDB Management Platform
          </p>
        </div>

        {/* Auth Card */}
        <div className="card shadow-hard">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-dark-900 dark:text-white">
                {isFirstAdmin ? 'Create Super Admin' : isLogin ? 'Sign In' : 'Sign Up'}
              </h2>
              <button
                onClick={handleClearData}
                className="p-2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300 transition-colors"
                title="Clear all data (Debug)"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-dark-500 dark:text-dark-400 mt-1">
              {isFirstAdmin 
                ? 'Create the first super administrator account'
                : isLogin 
                  ? 'Enter your credentials to access your account'
                  : 'Create a new account to get started'
              }
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="card-body space-y-4">
            {!isLogin && (
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-dark-400" />
                  <input
                    {...registerForm('name', { 
                      required: 'Name is required',
                      minLength: { value: 2, message: 'Name must be at least 2 characters' }
                    })}
                    type="text"
                    className={`input pl-10 ${errors.name ? 'input-error' : ''}`}
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.name && (
                  <p className="form-error">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors.name.message}
                  </p>
                )}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-dark-400" />
                <input
                  {...registerForm('email', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  type="email"
                  className={`input pl-10 ${errors.email ? 'input-error' : ''}`}
                  placeholder="Enter your email"
                />
              </div>
              {errors.email && (
                <p className="form-error">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-dark-400" />
                <input
                  {...registerForm('password', { 
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' }
                  })}
                  type={showPassword ? 'text' : 'password'}
                  className={`input pl-10 pr-10 ${errors.password ? 'input-error' : ''}`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-dark-400 hover:text-dark-600 dark:hover:text-dark-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="form-error">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full btn btn-primary"
            >
              {isFirstAdmin ? 'Create Super Admin' : isLogin ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="card-footer">
            <div className="flex items-center justify-between text-sm">
              {!isFirstAdmin && (
                <>
                  <button
                    onClick={() => {
                      setIsLogin(!isLogin);
                      reset();
                    }}
                    className="text-brand-600 hover:text-brand-700 font-medium"
                  >
                    {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                  </button>
                  <button
                    onClick={() => {
                      setIsFirstAdmin(true);
                      reset();
                    }}
                    className="text-dark-500 dark:text-dark-400 hover:text-dark-700 dark:hover:text-dark-300"
                  >
                    Create first admin<br />For debug purposes
                  </button>
                </>
              )}
              {isFirstAdmin && (
                <button
                  onClick={() => {
                    setIsFirstAdmin(false);
                    reset();
                  }}
                  className="text-dark-500 dark:text-dark-400 hover:text-dark-700 dark:hover:text-dark-300"
                >
                  Back to login
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;