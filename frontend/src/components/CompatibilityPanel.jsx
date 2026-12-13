import React from 'react';
import { ComingSoon } from './ComingSoon';
import { compatibilityExample } from './AiExamples';

/** Until the AI checker exists, buyers rely on the seller-declared fitment. */
export function CompatibilityPanel({ listing, showFitment = true }) {
  return (
    <ComingSoon
      title="AI Compatibility Check"
      description="Will tell you whether this part fits your car. For now, check the vehicles the seller listed."
      action="Check Compatibility"
      example={compatibilityExample}
    >
      {showFitment && (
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
      )}
    </ComingSoon>
  );
}
