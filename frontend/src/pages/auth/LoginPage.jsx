import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, LogIn, ShieldCheck, UserCheck } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { canOpen } from '../../utils/access';

export function LoginPage() {
  const { loginUser, sessionExpiredBanner } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const redirectByRole = (user) => {
    const from = location.state?.from;
    if (from && from !== '/login' && canOpen(from, user.roles)) {
      navigate(from, { replace: true });
      return;
    }
    if (user.activeRole === 'administrator') navigate('/admin', { replace: true });
    else if (user.activeRole === 'seller') navigate('/seller', { replace: true });
    else navigate('/account', { replace: true });
  };

  const onSubmit = async (data) => {
    setAuthError(null);
    const res = await loginUser({ email: data.email, password: data.password });
    if (!res.ok) {
      setAuthError(res);
      return;
    }
    redirectByRole(res.user);
  };

  const handleDemoLogin = async (email) => {
    setAuthError(null);
    const res = await loginUser({ email, password: 'Demo@1234' });
    if (!res.ok) {
      setAuthError(res);
      return;
    }
    redirectByRole(res.user);
  };

  const demoAccounts = [
    { label: 'Demo Buyer', email: 'buyer@smartautos.demo', role: 'Buyer (Ahmed Raza)' },
    { label: 'Demo Seller', email: 'seller@smartautos.demo', role: 'Seller (AutoHub Lahore)' },
    { label: 'Demo Dual Role', email: 'dual@smartautos.demo', role: 'Buyer + Seller (Usman Farooq)' },
    { label: 'Demo Admin', email: 'admin@smartautos.demo', role: 'Administrator (Ayesha Malik)' },
  ];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card-surface p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#E8F1FA] text-[#28566A]">
                <LogIn className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#243447]">Sign In to SmartAutos</h1>
                <p className="text-xs text-[#64748B]">Access your garage, orders, listings, or admin tools.</p>
              </div>
            </div>

            {sessionExpiredBanner && (
              <div className="mt-4 rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
                Your previous session expired. Please sign in again to continue.
              </div>
            )}

            {authError && (
              <div className="mt-4 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                <p>{authError.message}</p>
                {authError.code === 'UNVERIFIED' && authError.email && (
                  <Link
                    to={`/verify-email?email=${encodeURIComponent(authError.email)}`}
                    className="mt-1 inline-block font-bold text-[#28566A] underline"
                  >
                    Go to Email Verification →
                  </Link>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="label-text">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                  className="input-field"
                  placeholder="you@example.com"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="login-pass" className="text-sm font-medium text-[#243447]">Password</label>
                  <Link to="/forgot-password" className="text-xs font-semibold text-[#28566A] hover:underline">
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPass ? 'text' : 'password'}
                    {...register('password', { required: 'Password is required' })}
                    className="input-field pr-10"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
              </div>

              <button type="submit" className="btn-primary w-full">
                Sign In
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-[#64748B]">
              New to SmartAutos?{' '}
              <Link to="/register" className="font-semibold text-[#28566A] hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          {/* Demo accounts exist only after "npm run seed", so the shortcuts are development-only. */}
          {import.meta.env.DEV && (
          <div className="card-surface p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#28566A]" />
              <h2 className="text-base font-bold text-[#243447]">Demo Accounts</h2>
            </div>
            <p className="mt-1.5 text-xs text-[#64748B]">
              Use any pre-configured demo account below to test Buyer, Seller, Dual-Role switching, and Administrator workflows. Password for manual entry: <code>Demo@1234</code>.
            </p>

            <div className="mt-4 space-y-2.5">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleDemoLogin(acc.email)}
                  className="flex w-full items-center justify-between rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-3 text-left transition-colors hover:border-[#28566A] hover:bg-[#E8F1FA]"
                >
                  <div>
                    <p className="text-xs font-bold text-[#243447]">{acc.label}</p>
                    <p className="text-[11px] text-[#64748B]">{acc.role}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#28566A]">{acc.email}</p>
                  </div>
                  <UserCheck className="h-4 w-4 shrink-0 text-[#28566A]" />
                </button>
              ))}
            </div>
          </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
