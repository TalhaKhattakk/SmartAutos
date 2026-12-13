import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, MailCheck } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useApp();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    const res = await requestPasswordReset(email);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setSubmitted({ devToken: res.devToken });
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          {!submitted ? (
            <>
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#E8F1FA] text-[#28566A]">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-[#243447]">Forgot Password</h1>
                  <p className="text-xs text-[#64748B]">Request a time-limited password reset link.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="fp-email" className="label-text">Registered Email</label>
                  <input
                    id="fp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    placeholder="you@example.com"
                  />
                  {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
                </div>
                <button type="submit" className="btn-primary w-full">
                  Send Reset Link
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <MailCheck className="mx-auto h-10 w-10 text-emerald-600" />
              <h1 className="mt-3 text-xl font-bold text-[#243447]">Reset Instructions Prepared</h1>
              <p className="mt-2 text-xs text-[#64748B]">
                If an account exists for <strong>{email}</strong>, a single-use reset link has been sent. It works for one hour.
              </p>
              {submitted.devToken && (
                <Link
                  to={`/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(submitted.devToken)}`}
                  className="btn-primary mt-5 w-full"
                >
                  Open Reset Link (development only)
                </Link>
              )}
            </div>
          )}
          <div className="mt-5 text-center">
            <Link to="/login" className="text-xs font-semibold text-[#28566A] hover:underline">
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
