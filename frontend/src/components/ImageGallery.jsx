import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, EyeOff, ZoomIn } from 'lucide-react';
import { PartImage } from './PartImage';
import { Modal } from './Modal';

export function ImageGallery({ images = [], alt = 'Part image', damages = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [showMarkedRegions, setShowMarkedRegions] = useState(true);

  const safeImages = images.length ? images : [{ id: 'fallback', url: '' }];
  const current = safeImages[activeIdx] || safeImages[0];

  const prev = () => setActiveIdx((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  const next = () => setActiveIdx((i) => (i === safeImages.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-[12px] border border-[#DCE5EE] bg-white">
        <PartImage
          src={current.url}
          alt={alt}
          className="h-72 w-full sm:h-96"
          overlayRegions={activeIdx === 0 ? damages : []}
          showRegions={showMarkedRegions && damages.length > 0 && activeIdx === 0}
        />

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-[#DCE5EE] bg-white/90 p-2 text-[#243447] shadow-sm hover:bg-white"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-[#DCE5EE] bg-white/90 p-2 text-[#243447] shadow-sm hover:bg-white"
              aria-label="Next image"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}

        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          {damages.length > 0 && activeIdx === 0 && (
            <button
              type="button"
              onClick={() => setShowMarkedRegions((s) => !s)}
              className="inline-flex items-center gap-1 rounded-[8px] border border-[#DCE5EE] bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#243447] shadow-sm hover:bg-white"
            >
              {showMarkedRegions ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showMarkedRegions ? 'Hide AI Marks' : 'Show AI Marks'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="inline-flex items-center gap-1 rounded-[8px] border border-[#DCE5EE] bg-white/95 px-2.5 py-1.5 text-xs font-semibold text-[#243447] shadow-sm hover:bg-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            Zoom
          </button>
        </div>
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={img.id || idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-[8px] border-2 transition-all ${
                idx === activeIdx ? 'border-[#28566A]' : 'border-[#DCE5EE] opacity-75 hover:opacity-100'
              }`}
            >
              <PartImage src={img.url} alt={`${alt} thumbnail ${idx + 1}`} className="h-full w-full" />
            </button>
          ))}
        </div>
      )}

      <Modal open={zoomOpen} onClose={() => setZoomOpen(false)} title={alt} maxWidth="max-w-3xl">
        <PartImage
          src={current.url}
          alt={alt}
          className="h-[420px] w-full rounded-[10px]"
          overlayRegions={activeIdx === 0 ? damages : []}
          showRegions={showMarkedRegions && damages.length > 0 && activeIdx === 0}
        />
      </Modal>
    </div>
  );
}
