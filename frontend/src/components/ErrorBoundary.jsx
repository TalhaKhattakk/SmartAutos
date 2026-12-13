import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3] p-6">
          <div className="card-surface max-w-md p-6 text-center">
            <h1 className="text-lg font-bold text-[#243447]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#64748B]">
              {this.state.error?.message || 'An unexpected UI error occurred.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="btn-primary mt-5"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
