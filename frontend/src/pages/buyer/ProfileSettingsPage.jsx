import React, { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Lock, RefreshCw, ShieldCheck, Store, User } from 'lucide-react';
import { BuyerPortalLayout } from '../../layouts/BuyerPortalLayout';
import { SellerLayout } from '../../layouts/SellerLayout';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useApp } from '../../hooks/useApp';
import { StatusBadge } from '../../components/Badges';
import { evaluatePasswordStrength, isValidPakPhone } from '../../utils/validators';

export function ProfileSettingsPage() {
  const { currentUser, updateProfile, changePassword, enableSellerRole, switchRole, logoutUser, addToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isSellerPath = location.pathname.startsWith('/seller');
  const isAdminPath = location.pathname.startsWith('/admin');

  const [form, setForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    businessName: currentUser?.businessName || '',
    contactDetails: currentUser?.contactDetails || '',
    address: currentUser?.address || '',
    city: currentUser?.city || '',
    province: currentUser?.province || '',
    postalCode: currentUser?.postalCode || '',
  });

  const [prefs, setPrefs] = useState(
    currentUser?.notificationPrefs || {
      inApp: true,
      email: true,
      priceDrops: true,
      stockAlerts: true,
      orderUpdates: true,
    }
  );

  const [passForm, setPassForm] = useState({ current: '', next: '', confirm: '' });
  const [sellerModalOpen, setSellerModalOpen] = useState(searchParams.get('enableSeller') === '1');
  const [sellerSetup, setSellerSetup] = useState({
    phone: currentUser?.phone || '',
    businessName: currentUser?.businessName || '',
    contactDetails: currentUser?.contactDetails || '',
  });

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      addToast('Full name is required.', 'error');
      return;
    }
    if (form.phone && !isValidPakPhone(form.phone)) {
      addToast('Please enter a valid Pakistan phone number.', 'error');
      return;
    }
    updateProfile({ ...form, notificationPrefs: prefs });
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const strength = evaluatePasswordStrength(passForm.next);
    if (!strength.isValid) {
      addToast('New password must be 8+ chars with upper, lower, and number.', 'error');
      return;
    }
    if (passForm.next !== passForm.confirm) {
      addToast('New passwords do not match.', 'error');
      return;
    }
    const res = await changePassword(passForm.current, passForm.next);
    if (res.ok) setPassForm({ current: '', next: '', confirm: '' });
  };

  const handleEnableSeller = async (e) => {
    e.preventDefault();
    const res = await enableSellerRole(sellerSetup);
    if (!res.ok) return;
    setSellerModalOpen(false);
    navigate('/seller');
  };

  const Layout = isAdminPath ? AdminLayout : isSellerPath ? SellerLayout : BuyerPortalLayout;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="card-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1FA] text-[#28566A]">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#243447]">Profile &amp; Account Settings</h1>
                <p className="text-xs text-[#64748B]">{currentUser?.email}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={currentUser?.status || 'Active'} />
              {currentUser?.verified ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" /> Email Verified
                </span>
              ) : (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Unverified Email
                </span>
              )}
            </div>
          </div>

          {/* Roles & Role Switching */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-4">
            <div>
              <p className="text-xs font-bold text-[#243447]">
                Assigned Roles:{' '}
                <span className="uppercase text-[#28566A]">{currentUser?.roles?.join(', ')}</span>
              </p>
              <p className="text-xs text-[#64748B]">
                Active Portal View: <strong className="capitalize">{currentUser?.activeRole}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentUser?.roles?.includes('buyer') && currentUser?.roles?.includes('seller') && (
                <button
                  type="button"
                  onClick={() => {
                    const next = currentUser.activeRole === 'seller' ? 'buyer' : 'seller';
                    switchRole(next);
                    navigate(next === 'seller' ? '/seller' : '/account');
                  }}
                  className="btn-secondary py-2 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Switch to {currentUser.activeRole === 'seller' ? 'Buyer' : 'Seller'} View
                </button>
              )}
              {!currentUser?.roles?.includes('seller') && !currentUser?.roles?.includes('administrator') && (
                <button
                  type="button"
                  onClick={() => setSellerModalOpen((s) => !s)}
                  className="btn-primary py-2 text-xs"
                >
                  <Store className="h-3.5 w-3.5" />
                  Enable Seller Role
                </button>
              )}
            </div>
          </div>

          {sellerModalOpen && !currentUser?.roles?.includes('seller') && (
            <form onSubmit={handleEnableSeller} className="mt-4 space-y-3 rounded-[10px] border border-[#28566A]/30 bg-[#E8F1FA]/50 p-4">
              <h2 className="text-sm font-bold text-[#243447]">Enable Seller Role</h2>
              <p className="text-xs text-[#64748B]">
                Enter your phone number and seller contact details before creating listings.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="label-text text-xs">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={sellerSetup.phone}
                    onChange={(e) => setSellerSetup({ ...sellerSetup, phone: e.target.value })}
                    className="input-field py-2 text-xs"
                    placeholder="0300-1234567"
                  />
                </div>
                <div>
                  <label className="label-text text-xs">Shop / Business Name</label>
                  <input
                    type="text"
                    value={sellerSetup.businessName}
                    onChange={(e) => setSellerSetup({ ...sellerSetup, businessName: e.target.value })}
                    className="input-field py-2 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="label-text text-xs">Contact &amp; Shop Details *</label>
                <input
                  type="text"
                  required
                  value={sellerSetup.contactDetails}
                  onChange={(e) => setSellerSetup({ ...sellerSetup, contactDetails: e.target.value })}
                  className="input-field py-2 text-xs"
                  placeholder="Shop address or dispatch hub"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary py-2 text-xs">Activate Seller Role</button>
                <button type="button" onClick={() => setSellerModalOpen(false)} className="btn-secondary py-2 text-xs">Cancel</button>
              </div>
            </form>
          )}
        </div>

        {/* Profile Form & Notification Preferences */}
        <form onSubmit={handleProfileSave} className="card-surface space-y-5 p-6">
          <h2 className="text-base font-bold text-[#243447]">Personal &amp; Delivery Details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text text-xs">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">Delivery Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">Province / Region</label>
              <input
                type="text"
                value={form.province}
                onChange={(e) => setForm({ ...form, province: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">Postal Code</label>
              <input
                type="text"
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          {currentUser?.roles?.includes('seller') && (
            <div className="grid grid-cols-1 gap-4 border-t border-[#DCE5EE] pt-4 sm:grid-cols-2">
              <div>
                <label className="label-text text-xs">Seller Business Name</label>
                <input
                  type="text"
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text text-xs">Seller Contact Details</label>
                <input
                  type="text"
                  value={form.contactDetails}
                  onChange={(e) => setForm({ ...form, contactDetails: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          )}

          <div className="border-t border-[#DCE5EE] pt-4">
            <h3 className="text-sm font-bold text-[#243447]">Notification Preferences</h3>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                { key: 'inApp', label: 'In-application notifications' },
                { key: 'email', label: 'Email notifications' },
                { key: 'priceDrops', label: 'Wishlist price drop alerts' },
                { key: 'stockAlerts', label: 'Wishlist back-in-stock alerts' },
                { key: 'orderUpdates', label: 'Order status updates' },
              ].map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center gap-2 text-xs text-[#243447]">
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[item.key])}
                    onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                    className="accent-[#28566A]"
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn-primary">
              <CheckCircle2 className="h-4 w-4" />
              Save Changes
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className="card-surface space-y-4 p-6">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#28566A]" />
            <h2 className="text-base font-bold text-[#243447]">Change Password</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text text-xs">Current Password</label>
              <input
                type="password"
                value={passForm.current}
                onChange={(e) => setPassForm({ ...passForm, current: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">New Password</label>
              <input
                type="password"
                value={passForm.next}
                onChange={(e) => setPassForm({ ...passForm, next: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text text-xs">Confirm New Password</label>
              <input
                type="password"
                value={passForm.confirm}
                onChange={(e) => setPassForm({ ...passForm, confirm: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => { logoutUser(); navigate('/'); }} className="btn-danger py-2 text-xs">
              Logout
            </button>
            <button type="submit" className="btn-secondary">Update Password</button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
