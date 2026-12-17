import React from 'react';
import {
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
  MousePointerClick,
} from 'lucide-react';
import { OFFICE_ROOMS } from '../utils/wallFrameArt';

/**
 * Compact mobile-first floating bottom walkthrough bar.
 * Fits cleanly on a single row even on 360px phones, supports both tap AND
 * hold-to-walk smoothly, and respects iOS/Android safe-area insets.
 */
export default function OfficeTourBar({
  activeRoomIndex = 0,
  hoveredFrame = null,
  onWalkStep,
  onSetWalkVelocity,
  onLookSide,
  onOpenFooterInfo,
}) {
  const currentRoom = OFFICE_ROOMS[activeRoomIndex] || OFFICE_ROOMS[0];

  const startHoldWalk = (vel) => (e) => {
    e.preventDefault();
    onSetWalkVelocity?.(vel);
  };

  const stopHoldWalk = () => {
    onSetWalkVelocity?.(0);
  };

  return (
    <div
      className="pointer-events-none fixed inset-x-2 bottom-2.5 z-40 flex flex-col items-center gap-1.5 sm:inset-x-4 sm:bottom-5 sm:gap-2"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Live Room / Hover Instruction Pill */}
      <div className="pointer-events-auto glass-white inline-flex max-w-[94vw] items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-[#141112] shadow-sm sm:px-3.5 sm:py-1.5">
        <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-[#E32E2C]" />
        <span className="truncate">
          {hoveredFrame
            ? `Open: ${hoveredFrame.title}`
            : `${currentRoom.roomName} • Swipe/Scroll to walk • Tap any wall frame`}
        </span>
      </div>

      {/* Single-Row Thumb-Friendly Walk & Wall-Look Dock */}
      <div className="pointer-events-auto glass-white flex max-w-[98vw] flex-nowrap items-center justify-center gap-1 rounded-full p-1 shadow-[0_16px_40px_-14px_rgba(20,17,18,0.28)] sm:gap-1.5 sm:p-1.5">
        <button
          type="button"
          onClick={() => onLookSide?.('left')}
          title="View Nearest Left Wall Frame"
          aria-label="View Nearest Left Wall Frame"
          className="inline-flex h-10 items-center gap-0.5 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#141112] border border-black/[0.08] transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323] sm:gap-1 sm:px-3.5"
        >
          <ChevronLeft className="h-4 w-4 shrink-0 text-[#E32E2C]" />
          <span>Left</span>
          <span className="hidden sm:inline">Wall</span>
        </button>

        <button
          type="button"
          onClick={() => onWalkStep?.(-5.5)}
          onPointerDown={startHoldWalk(-0.22)}
          onPointerUp={stopHoldWalk}
          onPointerLeave={stopHoldWalk}
          onPointerCancel={stopHoldWalk}
          title="Walk Forward (Hold or Tap)"
          className="btn-3d-brand inline-flex h-10 select-none items-center gap-1 rounded-full px-3 text-[11px] font-bold text-white sm:px-4"
        >
          <ArrowUp className="h-3.5 w-3.5 shrink-0" />
          <span>Walk</span>
        </button>

        <button
          type="button"
          onClick={() => onLookSide?.('center')}
          title="Face Center Corridor"
          aria-label="Face Center Corridor"
          className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#57534E] border border-black/[0.08] transition active:scale-95 hover:text-[#C52323] sm:w-10"
        >
          <Compass className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onWalkStep?.(5.5)}
          onPointerDown={startHoldWalk(0.22)}
          onPointerUp={stopHoldWalk}
          onPointerLeave={stopHoldWalk}
          onPointerCancel={stopHoldWalk}
          title="Step Back (Hold or Tap)"
          className="inline-flex h-10 select-none items-center gap-0.5 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#141112] border border-black/[0.08] transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323] sm:gap-1 sm:px-3.5"
        >
          <ArrowDown className="h-3.5 w-3.5 shrink-0 text-[#C52323]" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => onLookSide?.('right')}
          title="View Nearest Right Wall Frame"
          aria-label="View Nearest Right Wall Frame"
          className="inline-flex h-10 items-center gap-0.5 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#141112] border border-black/[0.08] transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323] sm:gap-1 sm:px-3.5"
        >
          <span>Right</span>
          <span className="hidden sm:inline">Wall</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#E32E2C]" />
        </button>

        <button
          type="button"
          onClick={onOpenFooterInfo}
          title="UpScripts Location, Socials & Copyright"
          aria-label="UpScripts Info & Socials"
          className="inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF4F0] text-[#C52323] border border-[#E32E2C]/20 transition active:scale-95 hover:bg-brand-gradient hover:text-white sm:w-10"
        >
          <Info className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
