import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Car, ClipboardList, Heart, Package, Wrench } from 'lucide-react';
import { BuyerPortalLayout } from '../../layouts/BuyerPortalLayout';
import { useApp } from '../../hooks/useApp';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/Badges';
import { NotificationItem } from '../../components/NotificationItem';
import { formatDate, formatPKR } from '../../utils/formatters';

export function BuyerOverviewPage() {
  const {
    currentUser,
    userVehicles,
    orders,
    wishlist,
    partRequests,
    userNotifications,
    unreadNotificationCount,
    markNotificationRead,
  } = useApp();

  const myOrders = orders.filter((o) => o.buyerId === currentUser?.id);
  const myWishlist = wishlist.filter((w) => w.userId === currentUser?.id);
  const myRequests = partRequests.filter((r) => r.buyerId === currentUser?.id);
  const activeRequests = myRequests.filter((r) => r.status === 'Open');

  return (
    <BuyerPortalLayout>
      <div className="space-y-6">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Welcome back, {currentUser?.name}</h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Manage your saved vehicles, orders, wishlist alerts, and spare part requests.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/shop" className="btn-primary py-2 text-xs">Shop Parts</Link>
            <Link to="/advisor" className="btn-secondary py-2 text-xs">
              <Wrench className="h-3.5 w-3.5" /> Car Problem Advisor
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Saved Vehicles" value={userVehicles.length} subtitle="In My Garage" icon={Car} />
          <StatCard title="Total Orders" value={myOrders.length} subtitle="Placed & completed" icon={Package} tone="success" />
          <StatCard title="Wishlist Items" value={myWishlist.length} subtitle="Tracked for alerts" icon={Heart} />
          <StatCard
            title="Open Part Requests"
            value={activeRequests.length}
            subtitle={`${unreadNotificationCount} unread alert(s)`}
            icon={ClipboardList}
            tone="warning"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Recent Orders */}
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#243447]">Recent Orders</h2>
              <Link to="/orders" className="text-xs font-semibold text-[#28566A] hover:underline">
                View all →
              </Link>
            </div>
            {myOrders.length === 0 ? (
              <p className="text-xs text-[#64748B]">No orders placed yet.</p>
            ) : (
              <div className="space-y-3">
                {myOrders.slice(0, 4).map((ord) => (
                  <Link
                    key={ord.id}
                    to={`/orders/${ord.id}`}
                    className="flex items-center justify-between rounded-[10px] border border-[#DCE5EE] p-3 transition-colors hover:bg-[#FAF8F3]"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#243447]">{ord.id}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {formatDate(ord.createdAt)} • {ord.items.length} item(s)
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-[#243447]">{formatPKR(ord.total)}</p>
                      <div className="mt-1">
                        <StatusBadge status={ord.status} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Unread / Recent Notifications */}
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-[#243447]">
                <Bell className="h-4 w-4 text-[#28566A]" />
                Recent Notifications
              </h2>
              <Link to="/notifications" className="text-xs font-semibold text-[#28566A] hover:underline">
                View all →
              </Link>
            </div>
            {userNotifications.length === 0 ? (
              <p className="text-xs text-[#64748B]">No notifications yet.</p>
            ) : (
              <div className="space-y-2.5">
                {userNotifications.slice(0, 3).map((n) => (
                  <NotificationItem key={n.id} notification={n} onMarkRead={markNotificationRead} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </BuyerPortalLayout>
  );
}
