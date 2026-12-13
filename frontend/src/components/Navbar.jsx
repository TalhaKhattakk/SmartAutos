import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  Car,
  ChevronDown,
  GitCompare,
  Heart,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShoppingCart,
  Store,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { formatDateTime } from '../utils/formatters';

export function Navbar() {
  const {
    currentUser,
    cart,
    wishlist,
    compareIds,
    userNotifications,
    unreadNotificationCount,
    markNotificationRead,
    switchRole,
    logoutUser,
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const isBuyer = currentUser?.roles?.includes('buyer');
  const isSeller = currentUser?.roles?.includes('seller');
  const isAdmin = currentUser?.roles?.includes('administrator');
  const hasDualRoles = isBuyer && isSeller;

  const userWishlistCount = currentUser
    ? wishlist.filter((w) => w.userId === currentUser.id).length
    : 0;
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setMobileOpen(false);
  };

  const handleSwitchRole = () => {
    const nextRole = currentUser.activeRole === 'seller' ? 'buyer' : 'seller';
    switchRole(nextRole);
    setAccountOpen(false);
    navigate(nextRole === 'seller' ? '/seller' : '/account');
  };

  const handleSellPartClick = () => {
    setMobileOpen(false);
    if (!currentUser) {
      navigate('/register?role=seller');
    } else if (isSeller) {
      if (currentUser.activeRole !== 'seller') switchRole('seller');
      navigate('/seller/listings/new');
    } else {
      navigate('/account/profile?enableSeller=1');
    }
  };

  const navLinks = [
    { label: 'Shop Parts', to: '/shop' },
    { label: 'Categories', to: '/categories' },
    ...(!currentUser || isBuyer ? [{ label: 'My Garage', to: '/garage' }] : []),
    { label: 'Request a Part', to: '/requests/new' },
    { label: 'Car Problem Advisor', to: '/advisor' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE5EE] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Logo & Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[#243447] hover:bg-[#E8F1FA] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#28566A] text-white shadow-sm">
                <Wrench className="h-5 w-5" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-[#243447]">
                Smart<span className="text-[#28566A]">Autos</span>
              </span>
            </Link>
          </div>

          {/* Search Bar (Desktop) */}
          <form onSubmit={handleSearchSubmit} className="hidden max-w-md flex-1 md:flex">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search parts, brands, OEM or part number..."
                className="w-full rounded-l-[10px] border border-r-0 border-[#DCE5EE] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#243447] placeholder-[#64748B] focus:border-[#28566A] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-r-[10px] bg-[#28566A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E4354]"
            >
              Search
            </button>
          </form>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              to="/wishlist"
              className="relative rounded-[10px] p-2 text-[#243447] hover:bg-[#E8F1FA]"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {userWishlistCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#28566A] px-1 text-[10px] font-bold text-white">
                  {userWishlistCount}
                </span>
              )}
            </Link>

            {compareIds.length > 0 && (
            <Link
              to="/compare"
              className="relative rounded-[10px] p-2 text-[#243447] hover:bg-[#E8F1FA]"
              aria-label="Compare parts"
              title="Compare Parts"
            >
              <GitCompare className="h-5 w-5" />
              {compareIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#28566A] px-1 text-[10px] font-bold text-white">
                  {compareIds.length}
                </span>
              )}
            </Link>
            )}

            <Link
              to="/cart"
              className="relative rounded-[10px] p-2 text-[#243447] hover:bg-[#E8F1FA]"
              aria-label="Shopping cart"
              title="Shopping Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#28566A] px-1 text-[10px] font-bold text-white">
                  {cartItemCount}
                </span>
              )}
            </Link>

            {/* Notifications Bell */}
            {currentUser && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setAccountOpen(false);
                  }}
                  className="relative rounded-[10px] p-2 text-[#243447] hover:bg-[#E8F1FA]"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                      {unreadNotificationCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-[12px] border border-[#DCE5EE] bg-white p-3 shadow-elevated">
                    <div className="flex items-center justify-between border-b border-[#DCE5EE] pb-2">
                      <span className="text-xs font-bold text-[#243447]">Notifications</span>
                      <Link
                        to="/notifications"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-semibold text-[#28566A] hover:underline"
                      >
                        View all
                      </Link>
                    </div>
                    <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                      {userNotifications.slice(0, 4).length === 0 ? (
                        <p className="py-4 text-center text-xs text-[#64748B]">No notifications yet.</p>
                      ) : (
                        userNotifications.slice(0, 4).map((n) => (
                          <Link
                            key={n.id}
                            to={n.link || '/notifications'}
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                            }}
                            className={`block rounded-[8px] p-2 text-xs transition-colors hover:bg-[#E8F1FA]/60 ${
                              n.isRead ? 'bg-white' : 'bg-[#E8F1FA]/40 font-medium'
                            }`}
                          >
                            <p className="font-semibold text-[#243447]">{n.title}</p>
                            <p className="mt-0.5 line-clamp-2 text-[#64748B]">{n.message}</p>
                            <p className="mt-1 text-[10px] text-[#64748B]">{formatDateTime(n.createdAt)}</p>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Auth / Account Menu */}
            {!currentUser ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link to="/login" className="btn-secondary py-2 text-xs">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary py-2 text-xs">
                  Register
                </Link>
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen((o) => !o);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] px-2.5 py-1.5 text-xs font-semibold text-[#243447] hover:bg-[#E8F1FA]"
                >
                  <User className="h-4 w-4 text-[#28566A]" />
                  <span className="hidden max-w-[110px] truncate sm:inline">{currentUser.name}</span>
                  <span className="hidden rounded bg-[#E8F1FA] px-1.5 py-0.5 text-[10px] uppercase text-[#28566A] md:inline">
                    {currentUser.activeRole}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-[12px] border border-[#DCE5EE] bg-white py-2 shadow-elevated">
                    <div className="border-b border-[#DCE5EE] px-4 py-2">
                      <p className="truncate text-xs font-bold text-[#243447]">{currentUser.name}</p>
                      <p className="truncate text-[11px] text-[#64748B]">{currentUser.email}</p>
                    </div>

                    {isBuyer && (
                      <>
                        <Link to="/account" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA]">
                          <User className="h-4 w-4 text-[#28566A]" /> Buyer Overview
                        </Link>
                        <Link to="/garage" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA]">
                          <Car className="h-4 w-4 text-[#28566A]" /> My Garage
                        </Link>
                        <Link to="/orders" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA]">
                          <Package className="h-4 w-4 text-[#28566A]" /> My Orders
                        </Link>
                        <Link to="/wishlist" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA]">
                          <Heart className="h-4 w-4 text-[#28566A]" /> My Wishlist
                        </Link>
                        <Link to="/requests" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA]">
                          <Wrench className="h-4 w-4 text-[#28566A]" /> My Part Requests
                        </Link>
                      </>
                    )}

                    <Link to="/notifications" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA]">
                      <Bell className="h-4 w-4 text-[#28566A]" /> Notifications
                    </Link>

                    <Link to="/account/profile" onClick={() => setAccountOpen(false)} className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA]">
                      <Settings className="h-4 w-4 text-[#28566A]" /> My Profile & Settings
                    </Link>

                    {isSeller && (
                      <Link
                        to="/seller"
                        onClick={() => {
                          if (currentUser.activeRole !== 'seller') switchRole('seller');
                          setAccountOpen(false);
                        }}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#243447] hover:bg-[#E8F1FA]"
                      >
                        <Store className="h-4 w-4 text-[#28566A]" /> Seller Dashboard
                      </Link>
                    )}

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#28566A] hover:bg-[#E8F1FA]"
                      >
                        <Shield className="h-4 w-4" /> Admin Console
                      </Link>
                    )}

                    {hasDualRoles && (
                      <button
                        type="button"
                        onClick={handleSwitchRole}
                        className="flex w-full items-center gap-2.5 border-t border-[#DCE5EE] px-4 py-2 text-left text-xs font-semibold text-[#28566A] hover:bg-[#E8F1FA]"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Switch to {currentUser.activeRole === 'seller' ? 'Buyer' : 'Seller'} View
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        logoutUser();
                        navigate('/');
                      }}
                      className="flex w-full items-center gap-2.5 border-t border-[#DCE5EE] px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Secondary Nav */}
        <nav aria-label="Main navigation" className="hidden items-center justify-between border-t border-[#DCE5EE]/70 py-2 lg:flex">
          <div className="flex items-center gap-1">
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'bg-[#E8F1FA] text-[#28566A]' : 'text-[#243447] hover:bg-[#FAF8F3] hover:text-[#28566A]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleSellPartClick}
              className="rounded-[8px] px-3 py-1.5 text-xs font-semibold text-[#28566A] hover:bg-[#E8F1FA]"
            >
              Sell a Part
            </button>
          </div>
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#243447] px-3 py-1 text-xs font-semibold text-white hover:bg-[#1E4354]"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Console
            </Link>
          )}
        </nav>

        {/* Mobile Search Bar */}
        <form onSubmit={handleSearchSubmit} className="pb-3 md:hidden">
          <div className="flex">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search spare parts, part numbers..."
              className="w-full rounded-l-[10px] border border-r-0 border-[#DCE5EE] bg-[#FAF8F3] px-3 py-2 text-sm text-[#243447] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-r-[10px] bg-[#28566A] px-3.5 py-2 text-xs font-semibold text-white"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-white p-5 shadow-elevated">
            <div className="flex items-center justify-between border-b border-[#DCE5EE] pb-3">
              <span className="text-base font-extrabold text-[#243447]">
                Smart<span className="text-[#28566A]">Autos</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1 text-[#64748B]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-[10px] px-3 py-2.5 text-sm font-semibold text-[#243447] hover:bg-[#E8F1FA]"
                >
                  {item.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={handleSellPartClick}
                className="block w-full rounded-[10px] px-3 py-2.5 text-left text-sm font-semibold text-[#28566A] hover:bg-[#E8F1FA]"
              >
                Sell a Part
              </button>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-[10px] bg-[#243447] px-3 py-2.5 text-sm font-semibold text-white"
                >
                  Admin Console
                </Link>
              )}
            </div>
            {!currentUser && (
              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#DCE5EE] pt-4">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary py-2 text-xs">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary py-2 text-xs">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
