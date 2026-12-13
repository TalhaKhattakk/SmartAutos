import React, { useState } from 'react';
import { Wrench } from 'lucide-react';

export function PartImage({ src, alt, className = '', overlayRegions = [], showRegions = false }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex flex-col items-center justify-center bg-[#F3F7FB] text-[#64748B] ${className}`}>
        <Wrench className="h-8 w-8 text-[#28566A]/60" />
        <span className="mt-1.5 text-[11px] font-medium">Image unavailable</span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F3F7FB] ${className}`}>
      <img
        src={src}
        alt={alt || 'Automotive spare part'}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
      {showRegions &&
        overlayRegions.map((d, idx) =>
          d.region ? (
            <div
              key={idx}
              style={{
                left: `${d.region.x}%`,
                top: `${d.region.y}%`,
                width: `${d.region.w}%`,
                height: `${d.region.h}%`,
              }}
              className="pointer-events-none absolute rounded border-2 border-red-500 bg-red-500/15"
              title={`${d.type} (${Math.round((d.confidence || 0.8) * 100)}%)`}
            >
              <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {d.type} {Math.round((d.confidence || 0.8) * 100)}%
              </span>
            </div>
          ) : null
        )}
    </div>
  );
}
