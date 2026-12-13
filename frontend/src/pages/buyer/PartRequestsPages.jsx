import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, Plus, XCircle } from 'lucide-react';
import { BuyerPortalLayout } from '../../layouts/BuyerPortalLayout';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { StatusBadge } from '../../components/Badges';
import { VehicleSelector } from '../../components/VehicleSelector';
import { EmptyState } from '../../components/EmptyState';
import { daysRemaining, formatDate, formatPKR } from '../../utils/formatters';

export function MyRequestsPage() {
  const { currentUser, partRequests, requestOffers } = useApp();
  const myRequests = partRequests.filter((r) => r.buyerId === currentUser?.id);

  return (
    <BuyerPortalLayout>
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">My Spare Part Requests</h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Requests remain Open for 30 days. Matched sellers submit offers without seeing your personal contact details.
            </p>
          </div>
          <Link to="/requests/new" className="btn-primary py-2 text-xs">
            <Plus className="h-4 w-4" /> Request a Part
          </Link>
        </div>

        {myRequests.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No Part Requests Yet"
            description="Can't find a part in the marketplace? Post a request and let matched sellers reply with availability."
            actions={<Link to="/requests/new" className="btn-primary">Post a Part Request</Link>}
          />
        ) : (
          <div className="space-y-4">
            {myRequests.map((req) => {
              const offers = requestOffers.filter((o) => o.requestId === req.id);
              const isExpired = req.status === 'Open' && new Date(req.expiresAt) < new Date();
              const displayStatus = isExpired ? 'Expired' : req.status;

              return (
                <div key={req.id} className="card-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#28566A]">{req.id}</span>
                        <StatusBadge status={displayStatus} />
                        <span className="text-xs text-[#64748B]">{offers.length} seller response(s)</span>
                      </div>
                      <h2 className="mt-1.5 text-base font-bold text-[#243447]">{req.partName}</h2>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Vehicle: <strong className="text-[#243447]">{req.vehicle.make} {req.vehicle.model} {req.vehicle.year} {req.vehicle.variant}</strong> • Condition: {req.preferredCondition} • Budget: {req.budget ? formatPKR(req.budget) : 'Flexible'}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#64748B]">
                        <Clock className="h-3.5 w-3.5" />
                        Created {formatDate(req.createdAt)} • Expires {formatDate(req.expiresAt)} ({daysRemaining(req.expiresAt)} days left)
                      </p>
                    </div>
                    <Link to={`/requests/${req.id}`} className="btn-secondary py-2 text-xs">
                      View Responses
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BuyerPortalLayout>
  );
}

export function NewPartRequestPage() {
  const { currentUser, categories, selectedVehicle, createPartRequest, addToast } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    partName: '',
    partNumber: '',
    category: categories[0]?.name || 'Engine Parts',
    preferredCondition: 'Any',
    budget: '',
    notes: '',
  });
  const [vehicle, setVehicle] = useState(
    selectedVehicle || { make: '', model: '', year: '', variant: '' }
  );

  if (!currentUser) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-lg px-4 py-12 text-center">
          <div className="card-surface p-8">
            <h1 className="text-lg font-bold text-[#243447]">Sign In to Request a Spare Part</h1>
            <p className="mt-2 text-sm text-[#64748B]">Verified buyers can post spare part requests to matched sellers.</p>
            <Link to="/login" state={{ from: '/requests/new' }} className="btn-primary mt-5">Sign In</Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.partName.trim()) {
      addToast('Part name is required.', 'error');
      return;
    }
    if (!vehicle?.make || !vehicle?.model || !vehicle?.year) {
      addToast('Please select the target vehicle (Make, Model, Year).', 'error');
      return;
    }
    const res = await createPartRequest({ ...form, vehicle });
    if (!res.ok) {
      addToast(res.message, 'error');
      return;
    }
    navigate(`/requests/${res.request.id}`);
  };

  return (
    <BuyerPortalLayout>
      <div className="card-surface p-6 sm:p-8">
        <h1 className="text-xl font-bold text-[#243447]">Request an Unlisted Spare Part</h1>
        <p className="mt-1 text-xs text-[#64748B]">
          Matched sellers are notified automatically without revealing your personal phone number or address. Requests expire after 30 days.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text text-xs">Part Name *</label>
              <input
                type="text"
                required
                value={form.partName}
                onChange={(e) => setForm({ ...form, partName: e.target.value })}
                className="input-field"
                placeholder="e.g., Front Lower Control Arm Bushings"
              />
            </div>
            <div>
              <label className="label-text text-xs">Part Number / OEM (if known)</label>
              <input
                type="text"
                value={form.partNumber}
                onChange={(e) => setForm({ ...form, partNumber: e.target.value })}
                className="input-field"
                placeholder="e.g., 48068-02180"
              />
            </div>
            <div>
              <label className="label-text text-xs">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-field"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text text-xs">Preferred Condition</label>
              <select
                value={form.preferredCondition}
                onChange={(e) => setForm({ ...form, preferredCondition: e.target.value })}
                className="input-field"
              >
                <option value="Any">Any (New, Used, or Refurbished)</option>
                <option value="New">New</option>
                <option value="Used">Used</option>
                <option value="Refurbished">Refurbished</option>
              </select>
            </div>
          </div>

          <div className="rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-4">
            <p className="mb-2 text-xs font-bold text-[#243447]">Target Vehicle *</p>
            <VehicleSelector value={vehicle} onChange={setVehicle} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text text-xs">Target Budget in PKR (optional)</label>
              <input
                type="number"
                min="0"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="input-field"
                placeholder="e.g., 8500"
              />
            </div>
          </div>

          <div>
            <label className="label-text text-xs">Additional Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="input-field"
              placeholder="Specify left/right side, preferred brands, or urgency..."
            />
          </div>

          <div className="flex justify-end gap-3">
            <Link to="/requests" className="btn-secondary">Cancel</Link>
            <button type="submit" className="btn-primary">Submit Request</button>
          </div>
        </form>
      </div>
    </BuyerPortalLayout>
  );
}

export function RequestDetailPage() {
  const { id } = useParams();
  const { currentUser, partRequests, requestOffers, listings, closePartRequest } = useApp();

  const request = partRequests.find((r) => r.id === id);
  const offers = requestOffers.filter((o) => o.requestId === id);

  if (!request || (request.buyerId !== currentUser?.id && !currentUser?.roles?.includes('administrator'))) {
    return (
      <BuyerPortalLayout>
        <EmptyState
          title="Request Not Found"
          description="This part request could not be found."
          actions={<Link to="/requests" className="btn-primary">Back to Requests</Link>}
        />
      </BuyerPortalLayout>
    );
  }

  return (
    <BuyerPortalLayout>
      <div className="space-y-6">
        <div className="card-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE5EE] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#28566A]">{request.id}</span>
                <StatusBadge status={request.status} />
              </div>
              <h1 className="mt-2 text-xl font-bold text-[#243447]">{request.partName}</h1>
              <p className="mt-1 text-xs text-[#64748B]">
                Vehicle: <strong>{request.vehicle.make} {request.vehicle.model} {request.vehicle.year} {request.vehicle.variant}</strong> • Category: {request.category} • Part #: {request.partNumber || 'N/A'}
              </p>
            </div>
            {request.status === 'Open' && (
              <button
                type="button"
                onClick={() => closePartRequest(request.id)}
                className="btn-secondary py-2 text-xs"
              >
                Close Request
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
            <div><span className="text-[#64748B]">Preferred Condition:</span> <strong>{request.preferredCondition}</strong></div>
            <div><span className="text-[#64748B]">Budget:</span> <strong>{request.budget ? formatPKR(request.budget) : 'Flexible'}</strong></div>
            <div><span className="text-[#64748B]">Expires:</span> <strong>{formatDate(request.expiresAt)}</strong></div>
          </div>
          {request.notes && <p className="mt-3 text-xs text-[#64748B]">Notes: {request.notes}</p>}
        </div>

        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-[#243447]">Seller Responses ({offers.length})</h2>
          {offers.length === 0 ? (
            <p className="mt-3 text-xs text-[#64748B]">
              No sellers have responded yet. Matched sellers have been notified.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {offers.map((offer) => {
                const linked = offer.listingId ? listings.find((l) => l.id === offer.listingId) : null;
                return (
                  <div key={offer.id} className="rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {offer.responseType === 'Available' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-slate-500" />
                        )}
                        <span className="text-sm font-bold text-[#243447]">{offer.sellerBusinessName}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            offer.responseType === 'Available' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {offer.responseType}
                        </span>
                      </div>
                      <span className="text-xs text-[#64748B]">{formatDate(offer.createdAt)}</span>
                    </div>

                    {offer.responseType === 'Available' && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE5EE] pt-3 text-xs">
                        <div>
                          <p>
                            Offered Price: <strong className="text-sm text-[#243447]">{formatPKR(offer.offeredPrice)}</strong> • Condition: <strong>{offer.offeredCondition}</strong>
                          </p>
                          {offer.note && <p className="mt-1 text-[#64748B]">{offer.note}</p>}
                        </div>
                        {linked && (
                          <Link to={`/products/${linked.id}`} className="btn-primary py-1.5 text-xs">
                            View Offered Product
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </BuyerPortalLayout>
  );
}
