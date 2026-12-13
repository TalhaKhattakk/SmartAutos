import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Sparkles } from 'lucide-react';
import { SellerLayout } from '../../layouts/SellerLayout';
import { useApp } from '../../hooks/useApp';
import { StatusBadge } from '../../components/Badges';
import { EmptyState } from '../../components/EmptyState';
import { formatDate, formatPKR } from '../../utils/formatters';

export function SellerRequestsPage() {
  const { currentUser, partRequests, categories, vehicleCatalogue } = useApp();
  const [catFilter, setCatFilter] = useState('');
  const [makeFilter, setMakeFilter] = useState('');
  const [matchedOnly, setMatchedOnly] = useState(false);

  const makes = [...new Set(vehicleCatalogue.map((v) => v.make))];

  const openRequests = useMemo(() => {
    return partRequests
      .filter((r) => r.status === 'Open')
      .filter((r) => (!catFilter ? true : r.category === catFilter))
      .filter((r) => (!makeFilter ? true : r.vehicle.make === makeFilter))
      .filter((r) => (!matchedOnly ? true : r.matchedSellerIds?.includes(currentUser?.id)));
  }, [partRequests, catFilter, makeFilter, matchedOnly, currentUser]);

  return (
    <SellerLayout>
      <div className="space-y-5">
        <div className="card-surface p-5">
          <h1 className="text-xl font-bold text-[#243447]">Matched &amp; Open Buyer Part Requests</h1>
          <p className="mt-1 text-xs text-[#64748B]">
            Respond with Available (linking an eligible listing) or Not available. Buyer personal contact details remain hidden.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="input-field py-2 text-xs">
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
            <select value={makeFilter} onChange={(e) => setMakeFilter(e.target.value)} className="input-field py-2 text-xs">
              <option value="">All Vehicle Makes</option>
              {makes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <label className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] px-3 py-2 text-xs font-semibold text-[#243447]">
              <input
                type="checkbox"
                checked={matchedOnly}
                onChange={(e) => setMatchedOnly(e.target.checked)}
                className="accent-[#28566A]"
              />
              Show Matched to Me Only
            </label>
          </div>
        </div>

        {openRequests.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No open buyer part requests match your filters" />
        ) : (
          <div className="space-y-4">
            {openRequests.map((req) => {
              const isMatched = req.matchedSellerIds?.includes(currentUser?.id);
              return (
                <div key={req.id} className="card-surface p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#28566A]">{req.id}</span>
                        <StatusBadge status={req.status} />
                        {isMatched && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F1FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#28566A]">
                            <Sparkles className="h-3 w-3" /> Matched to You
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1.5 text-base font-bold text-[#243447]">{req.partName}</h2>
                      <p className="mt-1 text-xs text-[#64748B]">
                        Vehicle: <strong>{req.vehicle.make} {req.vehicle.model} {req.vehicle.year} {req.vehicle.variant}</strong> • Category: {req.category} • Condition Pref: {req.preferredCondition}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Buyer Budget: <strong>{req.budget ? formatPKR(req.budget) : 'Flexible'}</strong> • Expires: {formatDate(req.expiresAt)}
                      </p>
                    </div>
                    <Link to={`/seller/requests/${req.id}`} className="btn-primary py-2 text-xs">
                      Respond
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </SellerLayout>
  );
}

export function SellerRequestDetailPage() {
  const { id } = useParams();
  const { currentUser, partRequests, requestOffers, listings, submitRequestOffer, addToast } = useApp();

  const request = partRequests.find((r) => r.id === id);
  const myListings = listings.filter(
    (l) => l.sellerId === currentUser?.id && ['Published', 'Published (Queued for Review)'].includes(l.status)
  );
  const existingOffer = requestOffers.find((o) => o.requestId === id && o.sellerId === currentUser?.id);

  const [responseType, setResponseType] = useState('Available');
  const [listingId, setListingId] = useState(myListings[0]?.id || '');
  const [offeredPrice, setOfferedPrice] = useState(myListings[0]?.price || '');
  const [offeredCondition, setOfferedCondition] = useState(myListings[0]?.condition || 'New');
  const [note, setNote] = useState('');

  if (!request) {
    return (
      <SellerLayout>
        <EmptyState title="Request Not Found" actions={<Link to="/seller/requests" className="btn-primary">Back</Link>} />
      </SellerLayout>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (responseType === 'Available' && (!listingId || !offeredPrice)) {
      addToast('Select an eligible published listing and enter an offered price.', 'error');
      return;
    }
    await submitRequestOffer({
      requestId: request.id,
      responseType,
      listingId: responseType === 'Available' ? listingId : null,
      offeredPrice: responseType === 'Available' ? Number(offeredPrice) : null,
      offeredCondition: responseType === 'Available' ? offeredCondition : '',
      note,
    });
  };

  return (
    <SellerLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="card-surface p-6">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#28566A]">{request.id}</span>
            <StatusBadge status={request.status} />
          </div>
          <h1 className="mt-2 text-xl font-bold text-[#243447]">{request.partName}</h1>
          <div className="mt-3 space-y-1 text-xs text-[#64748B]">
            <p><strong>Vehicle:</strong> {request.vehicle.make} {request.vehicle.model} {request.vehicle.year} {request.vehicle.variant}</p>
            <p><strong>Category:</strong> {request.category} • <strong>Part #:</strong> {request.partNumber || 'Not specified'}</p>
            <p><strong>Preferred Condition:</strong> {request.preferredCondition} • <strong>Budget:</strong> {request.budget ? formatPKR(request.budget) : 'Flexible'}</p>
            <p><strong>Expires:</strong> {formatDate(request.expiresAt)}</p>
            {request.notes && <p><strong>Notes:</strong> {request.notes}</p>}
          </div>
          <p className="mt-3 text-[11px] text-[#64748B]">
            Privacy notice: Buyer personal contact details are hidden until an order is placed.
          </p>
        </div>

        {existingOffer ? (
          <div className="card-surface border-emerald-200 bg-emerald-50/50 p-6 text-xs">
            <p className="flex items-center gap-1.5 font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              You already responded: {existingOffer.responseType}
            </p>
            {existingOffer.offeredPrice && (
              <p className="mt-1 text-emerald-900">
                Offered: {formatPKR(existingOffer.offeredPrice)} ({existingOffer.offeredCondition})
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6">
            <h2 className="text-base font-bold text-[#243447]">Submit Seller Response</h2>
            <div className="flex gap-3">
              {['Available', 'Not available'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setResponseType(opt)}
                  className={`flex-1 rounded-[10px] border py-2.5 text-xs font-semibold ${
                    responseType === opt
                      ? 'border-[#28566A] bg-[#28566A] text-white'
                      : 'border-[#DCE5EE] bg-[#FAF8F3] text-[#243447]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {responseType === 'Available' && (
              <div className="space-y-4">
                <div>
                  <label className="label-text text-xs">Select Your Eligible Published Listing *</label>
                  {myListings.length === 0 ? (
                    <div className="rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                      You have no published listings yet.{' '}
                      <Link to="/seller/listings/new" className="font-bold underline">Create a listing first</Link>
                    </div>
                  ) : (
                    <select
                      value={listingId}
                      onChange={(e) => {
                        const found = myListings.find((l) => l.id === e.target.value);
                        setListingId(e.target.value);
                        if (found) {
                          setOfferedPrice(found.price);
                          setOfferedCondition(found.condition);
                        }
                      }}
                      className="input-field"
                    >
                      {myListings.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title} ({formatPKR(l.price)} • {l.condition})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text text-xs">Offered Price (PKR) *</label>
                    <input
                      type="number"
                      min="1"
                      value={offeredPrice}
                      onChange={(e) => setOfferedPrice(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text text-xs">Offered Condition *</label>
                    <select
                      value={offeredCondition}
                      onChange={(e) => setOfferedCondition(e.target.value)}
                      className="input-field"
                    >
                      <option value="New">New</option>
                      <option value="Used">Used</option>
                      <option value="Refurbished">Refurbished</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="label-text text-xs">Message to Buyer (optional)</label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="input-field"
                placeholder="Confirm OEM cross-reference or dispatch readiness..."
              />
            </div>

            <button
              type="submit"
              disabled={responseType === 'Available' && myListings.length === 0}
              className="btn-primary w-full"
            >
              Submit Response
            </button>
          </form>
        )}
      </div>
    </SellerLayout>
  );
}
