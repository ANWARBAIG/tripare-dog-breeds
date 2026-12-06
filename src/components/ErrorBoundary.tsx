import type { ReactNode } from 'react';
import {
  ErrorBoundary as ReactErrorBoundary,
  type FallbackProps,
} from 'react-error-boundary';
import { EmptyState } from './EmptyState';

type Props = {
  children: ReactNode;
  title?: string;
  onReset?: () => void;
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected error';
}

function logError(error: unknown) {
  if (__DEV__) {
    console.error(error);
  }
}

export function ErrorBoundary({ children, title, onReset }: Props) {
  const renderFallback = ({ error, resetErrorBoundary }: FallbackProps) => (
    <EmptyState
      title={title ?? 'Something went wrong'}
      message={errorMessage(error)}
      actionLabel="Try again"
      onAction={resetErrorBoundary}
    />
  );

  return (
    <ReactErrorBoundary
      fallbackRender={renderFallback}
      onError={logError}
      onReset={onReset}
    >
      {children}
    </ReactErrorBoundary>
  );
}
