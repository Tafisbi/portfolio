import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { SelectedWork } from '../data/portfolioItems';

interface WorkDetailModalProps {
  work: SelectedWork | null;
  onClose: () => void;
  onSelectAdjacent: (dir: -1 | 1) => void;
}

export const WorkDetailModal: React.FC<WorkDetailModalProps> = ({
  work,
  onClose,
  onSelectAdjacent,
}) => {
  const [mediaIdx, setMediaIdx] = useState(0);

  useEffect(() => {
    setMediaIdx(0);
  }, [work?.id]);

  useEffect(() => {
    if (!work) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelectAdjacent(1);
      if (e.key === 'ArrowLeft') onSelectAdjacent(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [work, onClose, onSelectAdjacent]);

  if (!work) return null;

  const activeMedia = work.gallery[mediaIdx] ?? work.gallery[0];

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-3 backdrop-blur-md md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-[#2A2A2A] bg-[#070707]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1E1E1E] px-5 py-4 md:px-7">
          <div className="font-mono-tech flex items-center gap-3 text-[11px] tracking-[0.14em] uppercase">
            <span className="text-[#F4F2ED]">{work.index}</span>
            <span className="text-[#8E8B84]">/</span>
            <span className="text-[#B8B5AE]">{work.discipline}</span>
            <span className="hidden text-[#8E8B84] sm:inline">·</span>
            <span className="hidden text-[#9A9790] sm:inline">{work.year}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectAdjacent(-1)}
              className="font-mono-tech flex cursor-pointer items-center gap-1 border border-[#242424] px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-[#B8B5AE] uppercase transition-colors hover:border-[#F4F2ED] hover:text-white"
              aria-label="Previous work"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              PREV
            </button>
            <button
              type="button"
              onClick={() => onSelectAdjacent(1)}
              className="font-mono-tech flex cursor-pointer items-center gap-1 border border-[#242424] px-2.5 py-1.5 text-[10px] tracking-[0.12em] text-[#B8B5AE] uppercase transition-colors hover:border-[#F4F2ED] hover:text-white"
              aria-label="Next work"
            >
              NEXT
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ml-2 cursor-pointer border border-[#242424] p-1.5 text-[#A8A59E] transition-colors hover:border-[#F4F2ED] hover:text-white"
              aria-label="Close project detail"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="grid grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left: Media Stage & Gallery Selector */}
          <div className="border-b border-[#1E1E1E] bg-black p-4 md:p-6 lg:col-span-7 lg:border-r lg:border-b-0">
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border border-[#1B1B1B] bg-[#040404]">
              {activeMedia?.mediaType === 'video' ? (
                <video
                  key={activeMedia.src}
                  src={activeMedia.src}
                  poster={activeMedia.poster}
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <img
                  src={activeMedia?.src}
                  alt={activeMedia?.alt || work.imageAlt}
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            {activeMedia?.caption && (
              <p className="font-mono-tech mt-3 text-[11px] tracking-[0.1em] text-[#8E8B84] uppercase">
                {activeMedia.caption}
              </p>
            )}

            {work.gallery.length > 1 && (
              <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1">
                {work.gallery.map((item, idx) => {
                  const isActive = idx === mediaIdx;
                  const thumbSrc =
                    item.mediaType === 'video'
                      ? item.poster || work.image
                      : item.src;
                  return (
                    <button
                      key={item.src + idx}
                      type="button"
                      onClick={() => setMediaIdx(idx)}
                      className={`group relative h-16 w-20 shrink-0 cursor-pointer overflow-hidden border transition-all ${
                        isActive
                          ? 'border-[#F4F2ED] opacity-100'
                          : 'border-[#252525] opacity-55 hover:opacity-90'
                      }`}
                    >
                      <img
                        src={thumbSrc}
                        alt={item.alt}
                        className="h-full w-full object-cover"
                      />
                      {item.mediaType === 'video' && (
                        <span className="font-mono-tech absolute right-1 bottom-1 bg-black/85 px-1 py-0.5 text-[8px] text-[#F4F2ED]">
                          MP4
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Editorial Details */}
          <div className="flex flex-col justify-between p-6 md:p-8 lg:col-span-5">
            <div>
              <p className="font-mono-tech text-[10.5px] tracking-[0.14em] text-[#9A9790] uppercase">
                {work.category}
              </p>
              <h3 className="font-bodoni mt-2 text-3xl leading-[1.08] font-bold text-[#F4F2ED] md:text-4xl">
                {work.title}
              </h3>
              <p className="font-mono-tech mt-2 text-[11px] tracking-[0.1em] text-[#A4A19A] uppercase">
                CLIENT: {work.client}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-[#C2BFB7]">
                {work.summary}
              </p>

              <div className="mt-6 border-t border-[#1E1E1E] pt-5">
                <p className="font-mono-tech mb-2.5 text-[10.5px] tracking-[0.14em] text-[#9A9790] uppercase">
                  DELIVERABLES
                </p>
                <ul className="space-y-1.5 text-sm text-[#DEDBD3]">
                  {work.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#F4F2ED]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 border-t border-[#1E1E1E] pt-5">
                <p className="font-mono-tech mb-1.5 text-[10.5px] tracking-[0.14em] text-[#9A9790] uppercase">
                  OUTCOME
                </p>
                <p className="text-sm leading-relaxed text-[#B5B2AA]">
                  {work.outcome}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
