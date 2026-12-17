import React, { useEffect } from 'react';
import { X, MapPin, CheckCircle2, Compass } from 'lucide-react';
import { OFFICE_ROOMS, OFFICE_WALL_FRAMES } from '../utils/wallFrameArt';

/**
 * Interactive architectural top-down 2D Floorplan of the UpScripts 3D Office.
 * Shows all 6 rooms, live visited count, active room pin, and all 18 clickable wall-frame pins.
 */
export default function OfficeFloorplanModal({
  isOpen,
  activeRoomIndex = 0,
  visitedRooms = new Set([0]),
  onClose,
  onSelectRoom,
  onSelectFrame,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const visitedCount = visitedRooms?.size || 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-[3px] sm:items-center sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="UpScripts 3D Office Floorplan"
    >
      <div
        className="relative max-h-[86dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-3xl border border-[#E32E2C]/20 bg-white/98 p-5 shadow-2xl sm:rounded-3xl sm:p-7"
        style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden"
        />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#57534E] hover:text-[#141112]"
          aria-label="Close floorplan map"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2.5 pr-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4F0] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#C52323]">
            <Compass className="h-3.5 w-3.5 text-[#F96525]" />
            Interactive Floorplan
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-[#FAFAFA] px-3 py-1 font-mono text-[10px] font-bold text-[#141112]">
            <CheckCircle2 className="h-3 w-3 text-[#E32E2C]" />
            Visited {visitedCount} / {OFFICE_ROOMS.length} Rooms
          </span>
        </div>

        <h2 className="mt-2.5 font-display text-xl font-extrabold text-[#141112] sm:text-2xl">
          Up<span className="text-brand-gradient">Scripts</span> Office Directory
        </h2>
        <p className="mt-1 text-xs text-[#57534E] sm:text-sm">
          Tap any room header to walk there, or tap any Left/Right wall frame pin to zoom
          directly into that panel.
        </p>

        {/* Top-Down Architectural Blueprint */}
        <div className="mt-5 space-y-3">
          {OFFICE_ROOMS.map((room, idx) => {
            const isCurrent = idx === activeRoomIndex;
            const isVisited = visitedRooms?.has(idx);
            const leftFrames = OFFICE_WALL_FRAMES.filter(
              (f) => f.roomId === room.id && f.side === 'left'
            );
            const rightFrames = OFFICE_WALL_FRAMES.filter(
              (f) => f.roomId === room.id && f.side === 'right'
            );

            return (
              <div
                key={room.id}
                className={`rounded-2xl border p-3.5 transition-all ${
                  isCurrent
                    ? 'border-[#E32E2C]/50 bg-[#FFF8F6] shadow-sm'
                    : 'border-black/[0.08] bg-[#FAFAFA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectRoom?.(room.id);
                    }}
                    className="flex items-center gap-2 text-left"
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                        isCurrent
                          ? 'bg-brand-gradient text-white'
                          : isVisited
                          ? 'bg-[#E32E2C]/15 text-[#A61F1F]'
                          : 'bg-white text-[#57534E] border border-black/[0.08]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-display text-sm font-bold text-[#141112]">
                      {room.roomName}
                    </span>
                  </button>

                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-gradient px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                      <MapPin className="h-2.5 w-2.5" />
                      You are here
                    </span>
                  )}
                </div>

                {/* Left Wall vs Right Wall Clickable Frame Pins */}
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#57534E]">
                      ◀ Left Wall
                    </p>
                    {leftFrames.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectFrame?.(f);
                        }}
                        className="flex w-full items-center justify-between rounded-xl border border-black/[0.07] bg-white px-3 py-2 text-left text-xs font-semibold text-[#141112] transition hover:border-[#E32E2C]/45 hover:text-[#C52323]"
                      >
                        <span className="truncate pr-2">{f.title}</span>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E32E2C]" />
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1.5">
                    <p className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#57534E]">
                      Right Wall ▶
                    </p>
                    {rightFrames.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectFrame?.(f);
                        }}
                        className="flex w-full items-center justify-between rounded-xl border border-black/[0.07] bg-white px-3 py-2 text-left text-xs font-semibold text-[#141112] transition hover:border-[#E32E2C]/45 hover:text-[#C52323]"
                      >
                        <span className="truncate pr-2">{f.title}</span>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F96525]" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
