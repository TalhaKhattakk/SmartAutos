import React, { useEffect, useState } from 'react';
import { aiApi } from '../services/api';

/** Compares a seller's declared fitment with the catalogue before the listing is submitted. */
export function FitmentWarnings({ partNumber, oemNumbers, universal, declaredFitments }) {
  const [state, setState] = useState({ text: 'Checking your fitment…', warnings: [] });
  const request = JSON.stringify({ partNumber, oemNumbers, universal, declaredFitments });

  useEffect(() => {
    let current = true;
    aiApi
      .validateFitment(JSON.parse(request))
      .then(({ warnings, checked }) => {
        if (!current) return;
        let text = 'The catalogue has no record for this part number, so your fitment could not be checked.';
        if (checked) text = warnings.length ? 'Please check these before submitting:' : 'Your fitment agrees with the catalogue.';
        setState({ text, warnings });
      })
      .catch(() => current && setState({ text: 'The fitment check is unavailable. You can still submit.', warnings: [] }));
    return () => {
      current = false;
    };
  }, [request]);

  return (
    <div
      role="status"
      className={`rounded-[10px] border p-3.5 text-xs ${
        state.warnings.length ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-[#DCE5EE] bg-[#E8F1FA]/60 text-[#243447]'
      }`}
    >
      <p className="font-bold">Fitment check</p>
      <p className="mt-1">{state.text}</p>
      {state.warnings.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-4">
          {state.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
