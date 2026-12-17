import React, { useEffect, useRef } from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
  MousePointerClick,
  ArrowUpRight,
  Play,
  Square,
  Map,
  FileText,
} from 'lucide-react';
import { OFFICE_ROOMS } from '../utils/wallFrameArt';

/**
 * Compact bottom floating control bar.
 * - Corridor mode: Quick Tour + Floorplan Map chips above the single-row Walk/Look dock.
 * - Zoomed Panel mode: Back, Prev/Next Panel, plus optional action CTA.
 */
const OfficeTourBar = React.memo(function OfficeTourBar({
  activeRoomIndex = 0,
  visitedCount = 1,
  hoveredFrame = null,
  zoomedFrame = null,
  tourActive = false,
  onToggleTour,
  onOpenFloorplan,
  onOpenQuickRead,
  onWalkStep,
  onSetWalkVelocity,
  onLookSide,
  onExitZoom,
  onStepZoomFrame,
  onTriggerFrameAction,
  onOpenFooterInfo,
}) {
  const currentRoom = OFFICE_ROOMS[activeRoomIndex] || OFFICE_ROOMS[0];
  const holdRef = useRef({ active: false, startedAt: 0, stepDelta: 0 });

  useEffect(() => {
    const clearHold = () => {
      if (holdRef.current.active) {
        holdRef.current.active = false;
        onSetWalkVelocity?.(0);
      }
    };
    window.addEventListener('blur', clearHold);
    return () => {
      window.removeEventListener('blur', clearHold);
      onSetWalkVelocity?.(0);
    };
  }, [onSetWalkVelocity]);

  // Clean tap-vs-hold handler: quick tap (< 220ms) steps cleanly once; holding glides continuously with ZERO double-jump on release!
  const startHoldWalk = (vel, stepDelta) => (e) => {
    e.preventDefault();
    holdRef.current = { active: true, startedAt: Date.now(), stepDelta };
    onSetWalkVelocity?.(vel);
  };

  const endHoldWalk = (shouldStepOnTap = true) => () => {
    if (!holdRef.current.active) return;
    const elapsed = Date.now() - holdRef.current.startedAt;
    const delta = holdRef.current.stepDelta;
    holdRef.current.active = false;
    onSetWalkVelocity?.(0);
    if (shouldStepOnTap && elapsed < 220) {
      onWalkStep?.(delta);
    }
  };

  const getActionLabel = (frame) => {
    if (!frame) return null;
    if (frame.kind === 'service') return 'Request Service';
    if (frame.kind === 'portfolio') return 'Start Similar';
    if (frame.kind === 'internships') return 'Apply Now';
    if (frame.kind === 'contact') return 'Open Form';
    if (frame.kind === 'about') return 'Contact Us';
    if (frame.kind === 'hero' || frame.kind === 'console') return 'Services';
    return null;
  };

  if (zoomedFrame) {
    const actionLabel = getActionLabel(zoomedFrame);
    return (
      <div
        className="pointer-events-none fixed inset-x-2 bottom-2.5 z-40 flex flex-col items-center gap-1.5 sm:inset-x-4 sm:bottom-5"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="pointer-events-auto glass-white flex max-w-[96vw] flex-nowrap items-center justify-center gap-1.5 rounded-full p-1.5 shadow-[0_16px_40px_-14px_rgba(20,17,18,0.3)]">
          <button
            type="button"
            onClick={onExitZoom}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#141112] px-3.5 text-[11px] font-bold text-white transition active:scale-95 hover:bg-neutral-800 sm:px-4"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#F96525]" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={() => onStepZoomFrame?.(-1)}
            title="Previous Wall Panel"
            aria-label="Previous Wall Panel"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141112] transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onStepZoomFrame?.(1)}
            title="Next Wall Panel"
            aria-label="Next Wall Panel"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141112] transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {actionLabel && (
            <button
              type="button"
              onClick={() => onTriggerFrameAction?.(zoomedFrame)}
              className="btn-3d-brand inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[11px] font-bold text-white sm:px-5"
            >
              <span>{actionLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-2 bottom-2.5 z-40 flex flex-col items-center gap-1.5 sm:inset-x-4 sm:bottom-5 sm:gap-2"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Quick Guided Tour + Floorplan Map + Status Row */}
      <div className="pointer-events-auto flex max-w-[96vw] flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={onToggleTour}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm transition active:scale-95 ${
            tourActive
              ? 'bg-[#141112] text-white'
              : 'glass-white text-[#A61F1F] hover:border-[#E32E2C]/40'
          }`}
        >
          {tourActive ? (
            <>
              <Square className="h-3 w-3 fill-[#F96525] text-[#F96525]" />
              <span>Stop Tour</span>
            </>
          ) : (
            <>
              <Play className="h-3 w-3 fill-[#E32E2C] text-[#E32E2C]" />
              <span>Guided Tour</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenFloorplan}
          className="glass-white inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-[#141112] shadow-sm transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323]"
        >
          <Map className="h-3 w-3 text-[#E32E2C]" />
          <span>
            Map ({visitedCount}/{OFFICE_ROOMS.length})
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenQuickRead}
          title="Open fast 2D Quick Read view"
          className="glass-white inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-[#141112] shadow-sm transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323]"
        >
          <FileText className="h-3 w-3 text-[#F96525]" />
          <span>Quick Read</span>
        </button>

        {hoveredFrame && (
          <div className="glass-white hidden max-w-xs items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-[#141112] shadow-sm sm:inline-flex">
            <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-[#E32E2C]" />
            <span className="truncate">Zoom: {hoveredFrame.title}</span>
          </div>
        )}
      </div>

      {/* Single-Row Thumb-Friendly Walk & Wall-Look Dock */}
      <div className="pointer-events-auto glass-white flex max-w-[98vw] flex-nowrap items-center justify-center gap-1 rounded-full p-1 shadow-[0_16px_40px_-14px_rgba(20,17,18,0.28)] sm:gap-1.5 sm:p-1.5">
        <button
          type="button"
          onClick={() => onLookSide?.('left')}
          title={`View Nearest Left Wall Frame (${currentRoom.roomName})`}
          aria-label="View Nearest Left Wall Frame"
          className="inline-flex h-10 items-center gap-0.5 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#141112] border border-black/[0.08] transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323] sm:gap-1 sm:px-3.5"
        >
          <ChevronLeft className="h-4 w-4 shrink-0 text-[#E32E2C]" />
          <span>Left</span>
          <span className="hidden sm:inline">Wall</span>
        </button>

        <button
          type="button"
          onPointerDown={startHoldWalk(-0.22, -5.0)}
          onPointerUp={endHoldWalk(true)}
          onPointerLeave={endHoldWalk(false)}
          onPointerCancel={endHoldWalk(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onWalkStep?.(-5.0);
            }
          }}
          title="Walk Forward (Tap or Hold)"
          className="btn-3d-brand inline-flex h-10 touch-none select-none items-center gap-1 rounded-full px-3 text-[11px] font-bold text-white sm:px-4"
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
          onPointerDown={startHoldWalk(0.22, 5.0)}
          onPointerUp={endHoldWalk(true)}
          onPointerLeave={endHoldWalk(false)}
          onPointerCancel={endHoldWalk(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onWalkStep?.(5.0);
            }
          }}
          title="Step Back (Tap or Hold)"
          className="inline-flex h-10 touch-none select-none items-center gap-0.5 rounded-full bg-white px-2.5 text-[11px] font-bold text-[#141112] border border-black/[0.08] transition active:scale-95 hover:border-[#E32E2C]/40 hover:text-[#C52323] sm:gap-1 sm:px-3.5"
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
});

export default OfficeTourBar;
