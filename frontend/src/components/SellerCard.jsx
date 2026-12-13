import React from 'react';
import { MapPin, ShieldCheck, Store } from 'lucide-react';
import { RatingStars } from './RatingStars';

export function SellerCard({ seller, reviewCount }) {
  if (!seller) return null;
  return (
    <div className="card-surface p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8F1FA] text-[#28566A]">
          <Store className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-bold text-[#243447]">
              {seller.businessName || seller.name}
            </h4>
            {seller.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="h-3 w-3" />
                Verified Email
              </span>
            )}
          </div>
          <div className="mt-1">
            <RatingStars rating={seller.rating || 0} count={reviewCount ?? seller.reviewCount ?? 0} />
          </div>
          {(seller.city || seller.province) && (
            <p className="mt-1.5 flex items-center gap-1 text-xs text-[#64748B]">
              <MapPin className="h-3.5 w-3.5" />
              {[seller.city, seller.province].filter(Boolean).join(', ')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
