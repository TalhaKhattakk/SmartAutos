import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, Package, ShieldAlert, Tag, Wrench } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

export function NotificationItem({ notification, onMarkRead }) {
  const iconMap = {
    order: <Package className="h-4 w-4 text-[#28566A]" />,
    alert: <Tag className="h-4 w-4 text-emerald-600" />,
    request: <Wrench className="h-4 w-4 text-amber-600" />,
    moderation: <ShieldAlert className="h-4 w-4 text-red-600" />,
    account: <Bell className="h-4 w-4 text-[#28566A]" />,
  };

  return (
    <div
      className={`flex items-start gap-3 rounded-[12px] border p-4 transition-colors ${
        notification.isRead
          ? 'border-[#DCE5EE] bg-white'
          : 'border-[#28566A]/30 bg-[#E8F1FA]/50'
      }`}
    >
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
        {iconMap[notification.type] || iconMap.account}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-[#243447]">
            {notification.title}
            {!notification.isRead && (
              <span className="ml-2 inline-block h-2 w-2 rounded-full bg-[#28566A]" aria-label="Unread" />
            )}
          </h4>
          <span className="text-xs text-[#64748B]">{formatDateTime(notification.createdAt)}</span>
        </div>
        <p className="mt-1 text-sm text-[#64748B]">{notification.message}</p>
        <div className="mt-2.5 flex flex-wrap items-center gap-3">
          {notification.link && (
            <Link
              to={notification.link}
              onClick={() => !notification.isRead && onMarkRead?.(notification.id)}
              className="text-xs font-semibold text-[#28566A] hover:underline"
            >
              View details →
            </Link>
          )}
          {!notification.isRead && onMarkRead && (
            <button
              type="button"
              onClick={() => onMarkRead(notification.id)}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#243447]"
            >
              <Check className="h-3.5 w-3.5" />
              Mark as read
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
