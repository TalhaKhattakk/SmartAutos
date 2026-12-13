import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Car,
  FileText,
  FolderTree,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Settings,
  Shield,
  ShieldAlert,
  Tag,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';

export function AdminLayout({ children }) {
  const { currentUser, logoutUser, fraudFlags } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingModeration = fraudFlags.filter((f) => f.reviewStatus === 'Pending').length;

  const navItems = [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard },
    { label: 'User Management', to: '/admin/users', icon: Users },
    { label: 'Listing Management', to: '/admin/listings', icon: ListChecks },
    { label: 'Moderation Queue', to: '/admin/moderation', icon: ShieldAlert, badge: pendingModeration },
    { label: 'Vehicle Catalogue', to: '/admin/catalogue/vehicles', icon: Car },
    { label: 'Categories', to: '/admin/catalogue/categories', icon: FolderTree },
    { label: 'Brands', to: '/admin/catalogue/brands', icon: Tag },
    { label: 'Fitment Management', to: '/admin/fitment', icon: Wrench },
    { label: 'AI Service Monitoring', to: '/admin/ai-monitoring', icon: Activity },
    { label: 'Reports & Statistics', to: '/admin/reports', icon: BarChart3 },
    { label: 'Audit Log', to: '/admin/audit-log', icon: FileText },
    { label: 'Profile', to: '/admin/profile', icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-white p-4">
      <div>
        <div className="flex items-center justify-between border-b border-[#DCE5EE] pb-4">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#243447] text-white">
              <Shield className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#243447]">SmartAutos</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#28566A]">Admin Console</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-[#64748B] lg:hidden"
            aria-label="Close admin sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between rounded-[10px] px-3 py-2 text-xs font-semibold transition-colors ${
                  active ? 'bg-[#28566A] text-white' : 'text-[#243447] hover:bg-[#E8F1FA]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white text-[#28566A]' : 'bg-amber-500 text-white'}`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#DCE5EE] pt-4">
        <Link to="/" className="block rounded-[10px] border border-[#DCE5EE] px-3 py-2 text-center text-xs font-semibold text-[#243447] hover:bg-[#FAF8F3]">
          Public Marketplace
        </Link>
        <button
          type="button"
          onClick={() => {
            logoutUser();
            navigate('/');
          }}
          className="flex w-full items-center justify-center gap-2 rounded-[10px] border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F3]">
      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-[#DCE5EE] bg-white lg:block">
          <SidebarContent />
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-slate-900/50" onClick={() => setSidebarOpen(false)} />
            <div className="relative w-64 max-w-[85vw] border-r border-[#DCE5EE] bg-white shadow-elevated">
              <SidebarContent />
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 items-center justify-between border-b border-[#DCE5EE] bg-white px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-1.5 text-[#243447] hover:bg-[#E8F1FA] lg:hidden"
                aria-label="Open admin menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-sm font-bold text-[#243447]">
                Administrator Console — {currentUser?.name}
              </span>
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
