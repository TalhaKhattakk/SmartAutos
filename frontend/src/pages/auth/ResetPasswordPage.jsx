import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Lock, XCircle } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { evaluatePasswordStrength } from '../../utils/validators';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const token = searchParams.get('token') || '';
  const { resetPasswordWithToken } = useApp();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [result, setResult] = useState(null);

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!strength.isValid) {
      setResult({ ok: false, message: 'Password must be at least 8 characters with uppercase, lowercase, and a number.' });
      return;
    }
    if (password !== confirm) {
      setResult({ ok: false, message: 'Passwords do not match.' });
      return;
    }
    setResult(await resetPasswordWithToken(email, token, password));
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#E8F1FA] text-[#28566A]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#243447]">Reset Password</h1>
              <p className="text-xs text-[#64748B]">{email || 'Set a new secure password'}</p>
            </div>
          </div>

          {result?.ok ? (
            <div className="mt-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <p className="mt-3 text-sm font-medium text-[#243447]">{result.message}</p>
              <Link to="/login" className="btn-primary mt-5 w-full">
                Sign In with New Password
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {result && !result.ok && (
                <div className="flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p>{result.message}</p>
                    {result.expired && (
                      <Link to="/forgot-password" className="mt-1 inline-block font-bold underline">
                        Request a new reset link
                      </Link>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="rp-new" className="label-text">New Password</label>
                <div className="relative">
                  <input
                    id="rp-new"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field pr-10"
                    placeholder="Minimum 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="rp-confirm" className="label-text">Confirm New Password</label>
                <input
                  id="rp-confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="input-field"
                  placeholder="Re-enter new password"
                />
              </div>

              <button type="submit" className="btn-primary w-full">
                Reset Password
              </button>
            </form>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
