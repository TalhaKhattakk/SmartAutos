import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, CreditCard, Lock, Truck, XCircle } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { Modal } from '../../components/Modal';
import { formatPKR } from '../../utils/formatters';
import { isValidPakPhone } from '../../utils/validators';

export function CheckoutPage() {
  const { currentUser, cart, listings, placeOrder, createSandboxPayment, confirmSandboxPayment, addToast } = useApp();
  const navigate = useNavigate();

  const [delivery, setDelivery] = useState({
    recipientName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
    city: currentUser?.city || '',
    province: currentUser?.province || 'Punjab',
    postalCode: currentUser?.postalCode || '',
  });
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState(null);
  const [sandboxModalOpen, setSandboxModalOpen] = useState(false);

  const items = cart
    .map((ci) => {
      const listing = listings.find((l) => l.id === ci.listingId);
      return listing ? { ...ci, listing } : null;
    })
    .filter(Boolean);

  const total = items.reduce((s, it) => s + it.listing.price * it.quantity, 0);

  if (!currentUser) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-lg px-4 py-12 text-center">
          <div className="card-surface p-8">
            <h1 className="text-lg font-bold text-[#243447]">Sign In Required for Checkout</h1>
            <p className="mt-2 text-sm text-[#64748B]">Only verified registered users can place orders.</p>
            <Link to="/login" state={{ from: '/checkout' }} className="btn-primary mt-5">Sign In</Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!items.length) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-lg px-4 py-12 text-center">
          <div className="card-surface p-8">
            <h1 className="text-lg font-bold text-[#243447]">No Items in Cart</h1>
            <Link to="/shop" className="btn-primary mt-5">Browse Spare Parts</Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const validateForm = () => {
    if (!delivery.recipientName.trim() || !delivery.address.trim() || !delivery.city.trim() || !delivery.province.trim()) {
      return 'Please complete all required delivery address fields.';
    }
    if (!isValidPakPhone(delivery.phone)) {
      return 'Please enter a valid Pakistan mobile number (e.g., 0300-1234567).';
    }
    return null;
  };

  const executeOrderPlacement = async (methodLabel, paymentId) => {
    const res = await placeOrder({ deliveryAddress: delivery, paymentMethod: methodLabel, paymentId });
    setSubmitting(false);

    if (!res.ok) {
      setCheckoutError(res.message);
      addToast(res.message, 'error');
      return;
    }
    addToast('Order placed successfully!', 'success');
    navigate(`/order-confirmation/${res.orders[0].id}`, { state: { orderIds: res.orders.map((o) => o.id) } });
  };

  const runSandboxPayment = async (outcome) => {
    setSandboxModalOpen(false);
    setSubmitting(true);
    setCheckoutError(null);
    const session = await createSandboxPayment(total);
    const result = session.ok ? await confirmSandboxPayment(session.paymentId, outcome) : session;
    if (!result.ok || result.status !== 'Paid') {
      setSubmitting(false);
      setCheckoutError(result.ok ? 'Sandbox payment failed: authorization declined. Order was not placed.' : result.message);
      return;
    }
    await executeOrderPlacement('Online Payment (Sandbox)', session.paymentId);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validateForm();
    if (err) {
      setCheckoutError(err);
      return;
    }
    if (paymentMethod === 'Online Payment (Sandbox)') {
      setSandboxModalOpen(true);
    } else {
      if (submitting) return; // Prevent duplicate submission
      setSubmitting(true);
      setCheckoutError(null);
      executeOrderPlacement('Cash on Delivery');
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
        <h1 className="mb-6 text-2xl font-bold text-[#243447]">Checkout &amp; Payment</h1>

        {checkoutError && (
          <div className="mb-6 flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{checkoutError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {/* Delivery Info */}
            <div className="card-surface p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5 text-[#28566A]" />
                <h2 className="text-base font-bold text-[#243447]">1. Delivery Information</h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text text-xs">Recipient Name *</label>
                  <input
                    type="text"
                    required
                    value={delivery.recipientName}
                    onChange={(e) => setDelivery({ ...delivery, recipientName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text text-xs">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={delivery.phone}
                    onChange={(e) => setDelivery({ ...delivery, phone: e.target.value })}
                    className="input-field"
                    placeholder="0300-1234567"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-text text-xs">Street / House Address *</label>
                  <input
                    type="text"
                    required
                    value={delivery.address}
                    onChange={(e) => setDelivery({ ...delivery, address: e.target.value })}
                    className="input-field"
                    placeholder="House #, Street #, Sector / Mohalla"
                  />
                </div>
                <div>
                  <label className="label-text text-xs">City *</label>
                  <input
                    type="text"
                    required
                    value={delivery.city}
                    onChange={(e) => setDelivery({ ...delivery, city: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Sahiwal / Lahore"
                  />
                </div>
                <div>
                  <label className="label-text text-xs">Province / Region *</label>
                  <select
                    value={delivery.province}
                    onChange={(e) => setDelivery({ ...delivery, province: e.target.value })}
                    className="input-field"
                  >
                    <option value="Punjab">Punjab</option>
                    <option value="Sindh">Sindh</option>
                    <option value="Khyber Pakhtunkhwa">Khyber Pakhtunkhwa</option>
                    <option value="Balochistan">Balochistan</option>
                    <option value="Islamabad Capital Territory">Islamabad Capital Territory</option>
                    <option value="Gilgit-Baltistan">Gilgit-Baltistan</option>
                    <option value="Azad Jammu & Kashmir">Azad Jammu &amp; Kashmir</option>
                  </select>
                </div>
                <div>
                  <label className="label-text text-xs">Postal Code</label>
                  <input
                    type="text"
                    value={delivery.postalCode}
                    onChange={(e) => setDelivery({ ...delivery, postalCode: e.target.value })}
                    className="input-field"
                    placeholder="57000"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="card-surface p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-[#28566A]" />
                <h2 className="text-base font-bold text-[#243447]">2. Payment Method</h2>
              </div>
              <div className="space-y-3">
                <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-4">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={() => setPaymentMethod('Cash on Delivery')}
                    className="mt-1 accent-[#28566A]"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#243447]">Cash on Delivery (Default)</p>
                    <p className="text-xs text-[#64748B]">Pay cash directly when the seller delivers the spare parts.</p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border border-[#DCE5EE] bg-white p-4">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Online Payment (Sandbox)'}
                    onChange={() => setPaymentMethod('Online Payment (Sandbox)')}
                    className="mt-1 accent-[#28566A]"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#243447]">
                      Online Payment (Sandbox Demo Gateway)
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Handled by an external sandbox gateway. SmartAutos never collects or stores card numbers.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div className="card-surface sticky top-20 p-5 sm:p-6">
              <h2 className="text-base font-bold text-[#243447]">Order Summary</h2>
              <div className="mt-4 divide-y divide-[#DCE5EE]">
                {items.map(({ listing, quantity }) => (
                  <div key={listing.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#243447]">{listing.title}</p>
                      <p className="text-[#64748B]">
                        Qty: {quantity} × {formatPKR(listing.price)}
                      </p>
                    </div>
                    <p className="font-bold text-[#243447]">{formatPKR(listing.price * quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-1.5 border-t border-[#DCE5EE] pt-4 text-xs text-[#64748B]">
                <p>Payment: <strong className="text-[#243447]">{paymentMethod}</strong></p>
                <p>
                  Deliver to: <strong className="text-[#243447]">{delivery.address || '—'}, {delivery.city || '—'}</strong>
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#DCE5EE] pt-4 text-lg font-extrabold text-[#243447]">
                <span>Total Amount</span>
                <span>{formatPKR(total)}</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary mt-5 w-full"
              >
                <Lock className="h-4 w-4" />
                {submitting ? 'Validating & Placing Order...' : 'Place Order'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* External Sandbox Payment Gateway Simulation Modal */}
      <Modal
        open={sandboxModalOpen}
        onClose={() => setSandboxModalOpen(false)}
        title="Sandbox Payment Gateway"
      >
        <div className="space-y-4">
          <div className="rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <strong>Sandbox:</strong> This is a test gateway. No real money is charged and no card details are collected or stored by SmartAutos.
          </div>
          <p className="text-sm text-[#243447]">
            Order Amount: <strong className="text-lg">{formatPKR(total)}</strong>
          </p>
          <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => runSandboxPayment('success')}
              className="btn-primary text-xs"
            >
              <CheckCircle2 className="h-4 w-4" />
              Simulate Success
            </button>
            <button
              type="button"
              onClick={() => runSandboxPayment('failure')}
              className="btn-danger text-xs"
            >
              <XCircle className="h-4 w-4" />
              Simulate Failure
            </button>
            <button
              type="button"
              onClick={() => {
                setSandboxModalOpen(false);
                setCheckoutError('Online payment was cancelled before completion. Your cart items are preserved.');
              }}
              className="btn-secondary text-xs"
            >
              Cancel Payment
            </button>
          </div>
        </div>
      </Modal>
    </PublicLayout>
  );
}
