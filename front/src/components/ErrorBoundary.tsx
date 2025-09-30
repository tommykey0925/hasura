import React, { Component, ReactNode } from 'react';
import { toast } from 'react-hot-toast';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

// Error Boundary Component
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    this.setState({
      error,
      errorInfo,
    });

    // Call the onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Show error toast
    toast.error(`Application Error: ${error.message}`, {
      duration: 5000,
      position: 'top-right',
    });

    // Log error to monitoring service in production
    if (import.meta.env.PROD) {
      // TODO: Integrate with error monitoring service (Sentry, LogRocket, etc.)
      console.error('Production error logged:', {
        error: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
      });
    }
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
          <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6">
            <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full">
              <svg
                className="w-6 h-6 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>

            <div className="mt-4 text-center">
              <h3 className="text-lg font-medium text-gray-900">
                Something went wrong
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {this.state.error?.message || 'An unexpected error occurred'}
              </p>

              {import.meta.env.DEV && this.state.errorInfo && (
                <details className="mt-4 text-left">
                  <summary className="cursor-pointer text-sm font-medium text-gray-700">
                    Error Details (Development Only)
                  </summary>
                  <pre className="mt-2 text-xs text-gray-600 whitespace-pre-wrap overflow-auto max-h-40 bg-gray-50 p-2 rounded">
                    {this.state.error?.stack}
                    {'\n\n'}
                    {this.state.errorInfo?.componentStack}
                  </pre>
                </details>
              )}

              <div className="mt-6 flex space-x-3">
                <button
                  onClick={this.handleRetry}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Try Again
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="flex-1 bg-gray-200 text-gray-900 py-2 px-4 rounded-md text-sm font-medium hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Reload Page
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Toast notification utilities
export const toastUtils = {
  // Success notifications
  success: (message: string, options?: { duration?: number; id?: string }) => {
    return toast.success(message, {
      duration: 4000,
      position: 'top-right',
      ...options,
    });
  },

  // Error notifications
  error: (message: string, options?: { duration?: number; id?: string }) => {
    return toast.error(message, {
      duration: 6000,
      position: 'top-right',
      ...options,
    });
  },

  // Warning notifications
  warning: (message: string, options?: { duration?: number; id?: string }) => {
    return toast(message, {
      duration: 5000,
      position: 'top-right',
      icon: '⚠️',
      style: {
        background: '#FEF3C7',
        color: '#92400E',
        border: '1px solid #F59E0B',
      },
      ...options,
    });
  },

  // Info notifications
  info: (message: string, options?: { duration?: number; id?: string }) => {
    return toast(message, {
      duration: 4000,
      position: 'top-right',
      icon: 'ℹ️',
      style: {
        background: '#DBEAFE',
        color: '#1E40AF',
        border: '1px solid #3B82F6',
      },
      ...options,
    });
  },

  // Loading notifications
  loading: (message: string, options?: { id?: string }) => {
    return toast.loading(message, {
      position: 'top-right',
      ...options,
    });
  },

  // Dismiss specific toast
  dismiss: (toastId?: string) => {
    toast.dismiss(toastId);
  },

  // Dismiss all toasts
  dismissAll: () => {
    toast.dismiss();
  },

  // Custom toast for validation errors
  validationError: (errors: Record<string, string>) => {
    const errorMessages = Object.entries(errors)
      .map(([field, message]) => `${field}: ${message}`)
      .join('\n');

    return toast.error(`Validation Failed:\n${errorMessages}`, {
      duration: 8000,
      position: 'top-right',
      style: {
        whiteSpace: 'pre-line',
      },
    });
  },

  // Task-specific notifications
  taskCreated: (taskTitle: string) => {
    return toastUtils.success(`Task "${taskTitle}" created successfully`);
  },

  taskUpdated: (taskTitle: string) => {
    return toastUtils.success(`Task "${taskTitle}" updated successfully`);
  },

  taskDeleted: (taskTitle: string) => {
    return toastUtils.success(`Task "${taskTitle}" deleted successfully`);
  },

  taskAssigned: (taskTitle: string, assigneeName: string) => {
    return toastUtils.info(`Task "${taskTitle}" assigned to ${assigneeName}`);
  },

  taskCompleted: (taskTitle: string) => {
    return toastUtils.success(`🎉 Task "${taskTitle}" completed!`);
  },

  // Network error notifications
  networkError: (message?: string) => {
    return toastUtils.error(
      message || 'Network error. Please check your connection and try again.',
      { duration: 8000 }
    );
  },

  // Authentication error notifications
  authError: (message?: string) => {
    return toastUtils.error(
      message || 'Authentication required. Please log in again.',
      { duration: 6000 }
    );
  },

  // Server error notifications
  serverError: (message?: string) => {
    return toastUtils.error(
      message || 'Server error. Please try again later.',
      { duration: 6000 }
    );
  },
};

// Hook for global error handling
export const useErrorHandler = () => {
  const handleError = React.useCallback((error: unknown, context?: string) => {
    console.error(`Error ${context ? `in ${context}` : ''}:`, error);

    let message = 'An unexpected error occurred';

    if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === 'string') {
      message = error;
    }

    // Show appropriate toast based on error type
    if (message.toLowerCase().includes('network')) {
      toastUtils.networkError(message);
    } else if (message.toLowerCase().includes('auth')) {
      toastUtils.authError(message);
    } else if (message.toLowerCase().includes('server')) {
      toastUtils.serverError(message);
    } else {
      toastUtils.error(message);
    }
  }, []);

  return { handleError };
};

// Global error handler for unhandled promise rejections
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    toastUtils.error('An unexpected error occurred. Please try again.');
  });
}

export default ErrorBoundary;