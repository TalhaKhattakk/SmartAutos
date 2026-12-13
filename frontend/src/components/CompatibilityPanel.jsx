import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { aiApi } from '../services/api';
import { VehicleSelector } from './VehicleSelector';

const RESULT_STYLES = {
  Compatible: { icon: CheckCircle2, className: 'border-emerald-300 bg-emerald-50 text-emerald-900' },
  'Not compatible': { icon: XCircle, className: 'border-red-300 bg-red-50 text-red-900' },
  Uncertain: { icon: HelpCircle, className: 'border-amber-300 bg-amber-50 text-amber-900' },
};

function SellerFitment({ listing }) {
  return (
    <div className="mt-3 text-xs">
      <p className="font-semibold text-[#243447]">Seller-declared fitment</p>
      {listing.universal ? (
        <p className="mt-1 text-[#64748B]">The seller marked this part as universal.</p>
      ) : listing.declaredFitments?.length ? (
        <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#64748B]">
          {listing.declaredFitments.map((f, i) => (
            <li key={i}>
              {f.make} {f.model} ({f.yearFrom}–{f.yearTo}, {f.variant})
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-[#64748B]">The seller has not listed any vehicles.</p>
      )}
    </div>
  );
}

/** Checks the buyer's vehicle against the fitment catalogue; falls back to the seller's list if that fails. */
export function CompatibilityPanel({ listing, showFitment = true }) {
  const { selectedVehicle, userVehicles } = useApp();
  const [vehicle, setVehicle] = useState(
    () => selectedVehicle || userVehicles.find((v) => v.isDefault) || { make: '', model: '', year: '', variant: '' }
  );
  const [state, setState] = useState({ loading: false, result: null, error: '' });

  const change = (next) => {
    setVehicle(next);
    setState({ loading: false, result: null, error: '' });
  };

  const check = async () => {
    if (!vehicle.make || !vehicle.model || !vehicle.year) {
      setState({ loading: false, result: null, error: 'Choose a make, model and year first.' });
      return;
    }
    setState({ loading: true, result: null, error: '' });
    try {
      const { make, model, year, variant } = vehicle;
      const result = await aiApi.checkCompatibility({ listingId: listing.id, vehicle: { make, model, year, variant: variant || '' } });
      setState({ loading: false, result, error: '' });
    } catch (err) {
      setState({ loading: false, result: null, error: err.message, unavailable: true });
    }
  };

  const style = state.result && RESULT_STYLES[state.result.result];

  return (
    <div className="card-surface p-4 sm:p-5">
      <h3 className="text-sm font-bold text-[#243447]">Compatibility Check</h3>
      <p className="mt-1 text-xs text-[#64748B]">
        Compares your vehicle with our fitment catalogue by part number. Advisory only: confirm before you buy.
      </p>
      <div className="mt-3">
        <VehicleSelector value={vehicle} onChange={change} compact />
      </div>
      <button type="button" onClick={check} disabled={state.loading} className="btn-primary mt-3 py-2 text-xs">
        {state.loading ? 'Checking…' : 'Check Compatibility'}
      </button>

      {state.error && (
        <p role="alert" className="mt-3 flex items-start gap-2 text-xs font-semibold text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {state.error}
          {state.unavailable && ' Use the seller’s list and confirm with the seller.'}
        </p>
      )}

      {style && (
        <div role="status" className={`mt-3 rounded-[10px] border p-3 text-xs ${style.className}`}>
          <p className="flex items-center gap-1.5 text-sm font-bold">
            <style.icon className="h-4 w-4" />
            {state.result.result}
          </p>
          <p className="mt-1">{state.result.explanation}</p>
          {state.result.matched.length > 0 && <p className="mt-1">Matched: {state.result.matched.join(', ')}</p>}
          {state.result.conflicts.length > 0 && <p>Conflicts: {state.result.conflicts.join(', ')}</p>}
        </div>
      )}

      {(showFitment || state.unavailable) && <SellerFitment listing={listing} />}
    </div>
  );
}
