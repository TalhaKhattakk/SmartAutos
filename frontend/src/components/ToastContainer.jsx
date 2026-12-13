import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useApp } from '../hooks/useApp';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  const styleMap = {
    success: 'border-emerald-200 bg-white text-emerald-800',
    warning: 'border-amber-200 bg-white text-amber-800',
    error: 'border-red-200 bg-white text-red-800',
    info: 'border-[#DCE5EE] bg-white text-[#243447]',
  };

  const iconMap = {
    success: <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />,
    warning: <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />,
    error: <XCircle className="h-4 w-4 shrink-0 text-red-600" />,
    info: <Info className="h-4 w-4 shrink-0 text-[#28566A]" />,
  };

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-2.5 rounded-[12px] border px-4 py-3 text-sm font-medium shadow-elevated ${
            styleMap[t.type] || styleMap.info
          }`}
        >
          <span className="mt-0.5">{iconMap[t.type] || iconMap.info}</span>
          <span className="flex-1">{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="rounded p-0.5 text-[#64748B] hover:text-[#243447]"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
