'use client';

import { AlertCircle, CheckCircle, Brain, Lightbulb, ClipboardList } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  className?: string;
}

export function LoadingState({ message = 'Loading…', className = '' }: LoadingStateProps) {
  return (
    <div className={`flex justify-center py-12 ${className}`}>
      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
        <svg className="animate-spin h-6 w-6 text-blue-500" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span>{message}</span>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className = '' }: EmptyStateProps) {
  return (
    <div className={`text-center py-12 ${className}`}>
      {icon && (
        <div className="mx-auto mb-3 text-gray-300 dark:text-gray-600">
          {icon}
        </div>
      )}
      <p className="font-medium text-gray-800 dark:text-gray-100">{title}</p>
      {description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({ message, onRetry, retryLabel = 'Retry', className = '' }: ErrorStateProps) {
  return (
    <div className={`p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-700 dark:text-red-300 flex items-center gap-2 ${className}`}>
      <AlertCircle size={18} className="flex-shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-sm font-medium hover:underline whitespace-nowrap"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}

// Pre-configured empty states for common scenarios
export function NoCheckInsEmptyState({ action }: { action: React.ReactNode }) {
  return (
    <EmptyState
      icon={<Brain size={48} />}
      title="No check-in data yet"
      description="Complete your first check-in to see trends and insights."
      action={action}
    />
  );
}

export function NoInsightsEmptyState({ action }: { action: React.ReactNode }) {
  return (
    <EmptyState
      icon={<Lightbulb size={48} />}
      title="Insights unlock after a few check-ins"
      description="Complete a few daily check-ins to get personalized AI insights."
      action={action}
    />
  );
}

export function NoSupportResourcesEmptyState() {
  return (
    <EmptyState
      icon={<ClipboardList size={48} />}
      title="No resources found"
      description="Try selecting a different category or check back later."
    />
  );
}

export function NoCalendarEntriesEmptyState() {
  return (
    <EmptyState
      icon={<ClipboardList size={48} />}
      title="No entries this month"
      description="Complete a check-in to see it appear on the calendar."
    />
  );
}