import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  Car,
  ClipboardList,
  GitCompare,
  Heart,
  LayoutDashboard,
  Package,
  Settings,
  Wrench,
} from 'lucide-react';
import { PublicLayout } from './PublicLayout';

const buyerMenu = [
  { label: 'Account Overview', to: '/account', icon: LayoutDashboard },
  { label: 'My Garage', to: '/garage', icon: Car },
  { label: 'My Orders', to: '/orders', icon: Package },
  { label: 'My Wishlist', to: '/wishlist', icon: Heart },
  { label: 'My Part Requests', to: '/requests', icon: ClipboardList },
  { label: 'Car Problem Advisor', to: '/advisor', icon: Wrench },
  { label: 'Product Comparison', to: '/compare', icon: GitCompare },
  { label: 'Notifications', to: '/notifications', icon: Bell },
  { label: 'Profile & Settings', to: '/account/profile', icon: Settings },
];

export function BuyerPortalLayout({ children }) {
  const location = useLocation();

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="w-full shrink-0 lg:w-64">
            <div className="card-surface p-3">
              <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Buyer Portal
              </p>
              <nav className="mt-1 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {buyerMenu.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex shrink-0 items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#28566A] text-white'
                          : 'text-[#243447] hover:bg-[#E8F1FA]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>

          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </PublicLayout>
  );
}
