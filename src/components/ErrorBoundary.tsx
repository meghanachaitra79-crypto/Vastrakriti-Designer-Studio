import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-ivory flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-surface border border-outline-variant rounded-sm p-8 flex flex-col gap-4">
            <span className="font-label text-label-sm text-accent-muted uppercase tracking-widest">
              Vastrakriti Designer Studio
            </span>
            <h1 className="font-headline text-headline-md text-primary">
              Something went wrong
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              We encountered an unexpected issue while loading the studio interface.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="self-start px-5 py-2.5 bg-primary text-on-primary rounded-sm font-label text-label-sm uppercase tracking-wider hover:bg-secondary transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
