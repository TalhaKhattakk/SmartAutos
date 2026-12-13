import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, RefreshCw, XCircle } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const initialToken = searchParams.get('token') || '';

  const { verifyEmailToken, resendVerificationEmail } = useApp();
  const [token, setToken] = useState(initialToken);
  const [state, setState] = useState({ status: 'pending', message: '' });

  const handleVerify = async () => {
    const res = await verifyEmailToken(email, token);
    if (res.ok) {
      setState({ status: 'verified', message: res.message });
    } else if (res.expired) {
      setState({ status: 'expired', message: res.message });
    } else {
      setState({ status: 'invalid', message: res.message });
    }
  };

  const handleResend = async () => {
    const res = await resendVerificationEmail(email);
    if (!res.ok) return;
    setToken(res.devToken || '');
    setState({ status: 'pending', message: 'If the account still needs verification, a new link has been sent.' });
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="card-surface p-6 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1FA] text-[#28566A]">
            {state.status === 'verified' ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            ) : state.status === 'expired' || state.status === 'invalid' ? (
              <XCircle className="h-6 w-6 text-red-600" />
            ) : (
              <Mail className="h-6 w-6" />
            )}
          </div>

          <h1 className="mt-4 text-xl font-bold text-[#243447]">
            {state.status === 'verified'
              ? 'Email Verified'
              : state.status === 'expired'
              ? 'Verification Link Expired'
              : 'Verify Your Email Address'}
          </h1>

          {email && (
            <p className="mt-2 text-xs font-semibold text-[#28566A]">{email}</p>
          )}

          <p className="mt-3 text-sm text-[#64748B]">
            {state.message ||
              'Email verification is required before creating listings, placing orders, posting requests, or writing reviews.'}
          </p>

          {state.status !== 'verified' && (
            <div className="mt-6 space-y-3">
              {token ? (
                <button type="button" onClick={handleVerify} className="btn-primary w-full">
                  Verify Email
                </button>
              ) : (
                <p className="rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-3 text-left text-xs text-[#64748B]">
                  Open the verification link we sent to your email address.
                </p>
              )}

              <button type="button" onClick={handleResend} className="btn-secondary w-full">
                <RefreshCw className="h-4 w-4" />
                Resend Verification Email
              </button>
            </div>
          )}

          <div className="mt-6 border-t border-[#DCE5EE] pt-4">
            <Link to="/login" className="btn-secondary w-full">
              Return to Sign In
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
