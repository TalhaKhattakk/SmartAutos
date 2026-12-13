import React from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert, XCircle, Clock, PauseCircle } from 'lucide-react';

export function StatusBadge({ status }) {
  const map = {
    Published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Published (Queued for Review)': 'bg-amber-50 text-amber-800 border-amber-200',
    'Held for review': 'bg-amber-50 text-amber-800 border-amber-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
    Removed: 'bg-red-50 text-red-700 border-red-200',
    Paused: 'bg-slate-100 text-slate-700 border-slate-200',
    Draft: 'bg-slate-100 text-slate-600 border-slate-200',
    Placed: 'bg-sky-50 text-sky-800 border-sky-200',
    Confirmed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Dispatched: 'bg-amber-50 text-amber-800 border-amber-200',
    Delivered: 'bg-teal-50 text-teal-800 border-teal-200',
    Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Cancelled: 'bg-red-50 text-red-700 border-red-200',
    Open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Closed: 'bg-slate-100 text-slate-700 border-slate-200',
    Expired: 'bg-red-50 text-red-700 border-red-200',
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Suspended: 'bg-red-50 text-red-700 border-red-200',
    Operational: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Degraded: 'bg-amber-50 text-amber-800 border-amber-200',
    Unavailable: 'bg-red-50 text-red-700 border-red-200',
    'Not Connected': 'bg-slate-100 text-slate-700 border-slate-200',
    Pending: 'bg-amber-50 text-amber-800 border-amber-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Declined: 'bg-red-50 text-red-700 border-red-200',
  };

  const cls = map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {status === 'Paused' && <PauseCircle className="h-3 w-3" />}
      {(status === 'Held for review' || status === 'Pending') && <Clock className="h-3 w-3" />}
      {(status === 'Published' || status === 'Completed' || status === 'Operational' || status === 'Active') && (
        <CheckCircle2 className="h-3 w-3" />
      )}
      {(status === 'Rejected' || status === 'Cancelled' || status === 'Suspended' || status === 'Unavailable') && (
        <XCircle className="h-3 w-3" />
      )}
      {status}
    </span>
  );
}

export function ConditionBadge({ condition, grade }) {
  const colorMap = {
    New: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Used: 'bg-amber-50 text-amber-800 border-amber-200',
    Refurbished: 'bg-sky-50 text-sky-800 border-sky-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        colorMap[condition] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {condition}
      {grade ? ` • ${grade}` : ''}
    </span>
  );
}

export function CompatibilityBadge({ result }) {
  if (!result) return null;
  if (result.status === 'Compatible') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Compatible
      </span>
    );
  }
  if (result.status === 'Not compatible') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
        <XCircle className="h-3.5 w-3.5" />
        Not compatible
      </span>
    );
  }
  if (result.status === 'ServiceUnavailable') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
        <AlertTriangle className="h-3.5 w-3.5" />
        Fitment Unverified
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
      <HelpCircle className="h-3.5 w-3.5" />
      Uncertain
    </span>
  );
}

export function RiskIndicator({ level, score }) {
  const map = {
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Medium: 'bg-amber-50 text-amber-800 border-amber-200',
    High: 'bg-red-50 text-red-700 border-red-200',
    Unknown: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${map[level] || map.Unknown}`}>
      <ShieldAlert className="h-3.5 w-3.5" />
      {level === 'Unscored' ? 'Not scored' : `${level} Risk`}
      {score !== undefined && score !== null ? ` (${Math.round(score * 100)}%)` : ''}
    </span>
  );
}
