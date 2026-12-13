import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, UserPlus, CheckCircle2, XCircle } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { evaluatePasswordStrength, isValidPakPhone } from '../../utils/validators';

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'seller' ? 'seller' : 'buyer';

  const { registerAccount } = useApp();
  const navigate = useNavigate();

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [roleChoice, setRoleChoice] = useState(initialRole);
  const [serverMsg, setServerMsg] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const passwordVal = watch('password', '');
  const strength = evaluatePasswordStrength(passwordVal);

  const onSubmit = async (data) => {
    setServerMsg(null);
    if (!strength.isValid) {
      setServerMsg({ type: 'error', text: 'Password must be at least 8 characters with uppercase, lowercase, and a number.' });
      return;
    }
    const roles =
      roleChoice === 'both' ? ['buyer', 'seller'] : [roleChoice];

    const res = await registerAccount({
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      roles,
      businessName: data.businessName || '',
      contactDetails: data.contactDetails || '',
    });

    if (!res.ok) {
      setServerMsg({ type: 'error', text: res.message });
      return;
    }

    const token = res.devToken ? `&token=${encodeURIComponent(res.devToken)}` : '';
    navigate(`/verify-email?email=${encodeURIComponent(data.email.trim().toLowerCase())}${token}`);
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
        <div className="card-surface p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#E8F1FA] text-[#28566A]">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#243447]">Create SmartAutos Account</h1>
              <p className="text-xs text-[#64748B]">One verified account can buy, sell, or do both.</p>
            </div>
          </div>

          {serverMsg && (
            <div className={`mt-4 rounded-[10px] border p-3 text-xs font-medium ${serverMsg.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-sky-200 bg-sky-50 text-sky-900'}`}>
              {serverMsg.text}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="label-text">Account Role</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'buyer', label: 'Buyer' },
                  { id: 'seller', label: 'Seller' },
                  { id: 'both', label: 'Buyer & Seller' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRoleChoice(opt.id)}
                    className={`rounded-[10px] border px-3 py-2 text-xs font-semibold transition-colors ${
                      roleChoice === opt.id
                        ? 'border-[#28566A] bg-[#28566A] text-white'
                        : 'border-[#DCE5EE] bg-[#FAF8F3] text-[#243447] hover:bg-[#E8F1FA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-name" className="label-text">Full Name *</label>
              <input
                id="reg-name"
                type="text"
                {...register('name', { required: 'Full name is required' })}
                className="input-field"
                placeholder="e.g., Ahmed Raza"
              />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="reg-email" className="label-text">Email Address *</label>
              <input
                id="reg-email"
                type="email"
                {...register('email', {
                  required: 'Email address is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
                })}
                className="input-field"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="reg-phone" className="label-text">Phone Number *</label>
              <input
                id="reg-phone"
                type="tel"
                {...register('phone', {
                  required: 'Phone number is required',
                  validate: (v) => isValidPakPhone(v) || 'Enter a valid Pakistan mobile number (e.g., 0300-1234567)',
                })}
                className="input-field"
                placeholder="0300-1234567"
              />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
            </div>

            {(roleChoice === 'seller' || roleChoice === 'both') && (
              <div className="space-y-3 rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-4">
                <p className="text-xs font-bold text-[#243447]">Seller Details (Required before publishing listings)</p>
                <div>
                  <label htmlFor="reg-biz" className="label-text text-xs">Shop / Business Name</label>
                  <input
                    id="reg-biz"
                    type="text"
                    {...register('businessName')}
                    className="input-field py-2 text-xs"
                    placeholder="e.g., Lahore Auto Spares"
                  />
                </div>
                <div>
                  <label htmlFor="reg-contact" className="label-text text-xs">Seller Contact / Shop Address *</label>
                  <input
                    id="reg-contact"
                    type="text"
                    {...register('contactDetails', {
                      required: 'Seller contact details are required for seller accounts',
                    })}
                    className="input-field py-2 text-xs"
                    placeholder="Shop #, Market / Street, City"
                  />
                  {errors.contactDetails && <p className="mt-1 text-xs text-red-600">{errors.contactDetails.message}</p>}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="reg-pass" className="label-text">Password *</label>
              <div className="relative">
                <input
                  id="reg-pass"
                  type={showPass ? 'text' : 'password'}
                  {...register('password', { required: 'Password is required' })}
                  className="input-field pr-10"
                  placeholder="Minimum 8 characters"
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
              {passwordVal && (
                <div className="mt-2 rounded-[8px] border border-[#DCE5EE] bg-[#FAF8F3] p-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#243447]">Password strength:</span>
                    <span
                      className={`font-bold ${
                        strength.label === 'Strong'
                          ? 'text-emerald-700'
                          : strength.label === 'Medium'
                          ? 'text-amber-700'
                          : 'text-red-600'
                      }`}
                    >
                      {strength.label}
                    </span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-1 text-[11px]">
                    <span className={`inline-flex items-center gap-1 ${strength.checks.length ? 'text-emerald-700' : 'text-[#64748B]'}`}>
                      {strength.checks.length ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />} 8+ characters
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.upper ? 'text-emerald-700' : 'text-[#64748B]'}`}>
                      {strength.checks.upper ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />} Uppercase letter
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.lower ? 'text-emerald-700' : 'text-[#64748B]'}`}>
                      {strength.checks.lower ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />} Lowercase letter
                    </span>
                    <span className={`inline-flex items-center gap-1 ${strength.checks.number ? 'text-emerald-700' : 'text-[#64748B]'}`}>
                      {strength.checks.number ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />} Number
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm" className="label-text">Confirm Password *</label>
              <div className="relative">
                <input
                  id="reg-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (val) => val === passwordVal || 'Passwords do not match',
                  })}
                  className="input-field pr-10"
                  placeholder="Re-enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" className="btn-primary w-full">
              Register Account
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#64748B]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#28566A] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}
