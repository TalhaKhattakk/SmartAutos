import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export function ErrorState({ title = 'Unable to load content', message, onRetry }) {
  return (
    <div className="rounded-[12px] border border-red-200 bg-red-50/60 p-6 text-center">
      <AlertCircle className="mx-auto mb-2 h-8 w-8 text-red-600" />
      <h3 className="text-base font-semibold text-red-900">{title}</h3>
      {message && <p className="mt-1 text-sm text-red-700">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4">
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}
