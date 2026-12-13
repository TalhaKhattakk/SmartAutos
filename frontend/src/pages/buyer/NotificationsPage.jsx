import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { BuyerPortalLayout } from '../../layouts/BuyerPortalLayout';
import { SellerLayout } from '../../layouts/SellerLayout';
import { useApp } from '../../hooks/useApp';
import { NotificationItem } from '../../components/NotificationItem';
import { EmptyState } from '../../components/EmptyState';

export function NotificationsPage() {
  const { userNotifications, unreadNotificationCount, markNotificationRead, markAllNotificationsRead } = useApp();
  const location = useLocation();
  const [filter, setFilter] = useState('all');

  const isSellerPath = location.pathname.startsWith('/seller');
  const Layout = isSellerPath ? SellerLayout : BuyerPortalLayout;

  const list = filter === 'unread' ? userNotifications.filter((n) => !n.isRead) : userNotifications;

  return (
    <Layout>
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Notification Center</h1>
            <p className="mt-0.5 text-xs text-[#64748B]">
              You have <strong>{unreadNotificationCount}</strong> unread notification(s).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-[8px] px-3 py-1.5 text-xs font-semibold ${filter === 'all' ? 'bg-[#28566A] text-white' : 'border border-[#DCE5EE] bg-white text-[#243447]'}`}
            >
              All ({userNotifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`rounded-[8px] px-3 py-1.5 text-xs font-semibold ${filter === 'unread' ? 'bg-[#28566A] text-white' : 'border border-[#DCE5EE] bg-white text-[#243447]'}`}
            >
              Unread ({unreadNotificationCount})
            </button>
            {unreadNotificationCount > 0 && (
              <button type="button" onClick={markAllNotificationsRead} className="btn-secondary py-1.5 text-xs">
                <CheckCheck className="h-3.5 w-3.5" /> Mark All Read
              </button>
            )}
          </div>
        </div>

        {list.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="Order updates, wishlist price/stock alerts, part request matches, and moderation updates will appear here."
          />
        ) : (
          <div className="space-y-3">
            {list.map((n) => (
              <NotificationItem key={n.id} notification={n} onMarkRead={markNotificationRead} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
