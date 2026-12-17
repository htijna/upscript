import React, { useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowUpRight, Building2, Sun, Moon, Volume2, VolumeX } from 'lucide-react';
import { OFFICE_ROOMS } from '../utils/wallFrameArt';

const Navbar = React.memo(function Navbar({
  activeStageIndex = 0,
  scrollProgress = 0,
  lightingMode = 'day',
  soundEnabled = false,
  onToggleLighting,
  onToggleSound,
  onNavigateRoom,
  onOpenContact,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50 });

  const dockRef = useRef(null);
  const navContainerRef = useRef(null);
  const linkRefs = useRef([]);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    const updatePill = () => {
      const targetIdx = hoveredIdx !== null ? hoveredIdx : activeStageIndex;
      const el = linkRefs.current[targetIdx];
      const parent = navContainerRef.current;
      if (el && parent) {
        const parentRect = parent.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        setPillStyle({
          left: elRect.left - parentRect.left,
          width: elRect.width,
          opacity: 1,
        });
      }
    };
    let active = true;
    updatePill();
    document.fonts?.ready.then(() => {
      if (active) updatePill();
    });
    window.addEventListener('resize', updatePill);
    return () => {
      active = false;
      window.removeEventListener('resize', updatePill);
    };
  }, [activeStageIndex, hoveredIdx]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleDockMouseMove = (e) => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;
    const el = dockRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      ry: (nx - 0.5) * 6,
      rx: (0.5 - ny) * 5,
      gx: nx * 100,
    });
  };

  const handleDockMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50 });
    setHoveredIdx(null);
  };

  const handleRoomClick = (roomId) => {
    setMobileOpen(false);
    onNavigateRoom?.(roomId);
  };

  const currentRoom = OFFICE_ROOMS[activeStageIndex] || OFFICE_ROOMS[0];

  return (
    <header
      className="pointer-events-none fixed top-0 inset-x-0 z-50 px-2.5 pt-2.5 sm:px-6 sm:pt-4"
      style={{ paddingTop: 'max(0.625rem, env(safe-area-inset-top, 0px))' }}
    >
      <div className="mx-auto max-w-6xl" style={{ perspective: '1200px' }}>
        <div
          ref={dockRef}
          onMouseMove={handleDockMouseMove}
          onMouseLeave={handleDockMouseLeave}
          style={{
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
              2
            )}deg)`,
            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            transformStyle: 'preserve-3d',
          }}
          className="pointer-events-auto relative overflow-hidden rounded-full border border-[#E32E2C]/18 bg-white/92 shadow-[0_14px_34px_-16px_rgba(166,31,31,0.24)] backdrop-blur-md md:bg-white/85 md:shadow-[0_18px_46px_-18px_rgba(166,31,31,0.28)] md:backdrop-blur-2xl"
        >
          {/* Specular Top Rim Light Tracking Cursor */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] opacity-85"
            style={{
              background: `radial-gradient(circle 180px at ${tilt.gx}% 0%, rgba(249,101,37,0.95), rgba(227,46,44,0.45) 45%, transparent 80%)`,
            }}
          />

          <div className="flex items-center justify-between gap-1 px-2.5 py-2 sm:gap-3 sm:px-5 sm:py-2.5">
            {/* Brand Logo & Current 3D Room */}
            <button
              type="button"
              onClick={() => handleRoomClick('home')}
              className="group flex min-w-0 shrink items-center gap-1.5 text-left focus:outline-none sm:gap-2.5"
              aria-label="Walk to Reception Lobby"
            >
              <span
                className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white border border-[#E32E2C]/18 shadow-sm transition-transform duration-700 ease-out group-hover:[transform:rotateY(360deg)_scale(1.08)] sm:h-9 sm:w-9"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <img
                  src="/logo.png"
                  alt="UpScripts logo"
                  className="h-4.5 w-auto object-contain sm:h-5"
                />
              </span>
              <div className="flex min-w-0 flex-col leading-none">
                <span className="truncate font-display text-[14px] font-extrabold tracking-tight text-[#141112] sm:text-[17px]">
                  Up<span className="text-brand-gradient">Scripts</span>
                  <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#F96525]" />
                </span>
                <span className="mt-0.5 inline-flex max-w-[92px] items-center gap-1 truncate font-mono text-[9px] font-semibold text-[#C52323]/90 sm:max-w-none sm:text-[9.5px]">
                  <Building2 className="h-2.5 w-2.5 shrink-0 text-[#F96525]" />
                  <span className="truncate">{currentRoom.roomName}</span>
                </span>
              </div>
            </button>

            {/* Center: Sliding Magnetic Pill Room Navigation */}
            <nav
              ref={navContainerRef}
              aria-label="3D Office Rooms"
              className="relative hidden items-center gap-0.5 rounded-full bg-black/[0.03] p-1 border border-black/[0.04] md:flex"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${pillStyle.left}px)`,
                  width: `${pillStyle.width}px`,
                  opacity: pillStyle.opacity,
                }}
                className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-brand-gradient shadow-[0_6px_18px_-4px_rgba(227,46,44,0.55)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />

              {OFFICE_ROOMS.map((room, idx) => {
                const isSelected =
                  hoveredIdx !== null ? hoveredIdx === idx : activeStageIndex === idx;
                return (
                  <button
                    key={room.id}
                    ref={(el) => {
                      linkRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => handleRoomClick(room.id)}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className={`relative z-10 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200 lg:text-[13px] ${
                      isSelected ? 'text-white' : 'text-[#57534E] hover:text-[#141112]'
                    }`}
                  >
                    {room.label}
                  </button>
                );
              })}
            </nav>

            {/* Desktop Audio + Lighting Toggles + Primary CTA */}
            <div className="hidden items-center gap-1.5 md:flex">
              <button
                type="button"
                onClick={onToggleSound}
                title={soundEnabled ? 'Mute sound effects' : 'Enable subtle sound effects'}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141112] transition hover:border-[#E32E2C]/40 hover:text-[#C52323]"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-[#E32E2C]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#57534E]" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleLighting}
                title={
                  lightingMode === 'day'
                    ? 'Switch to Evening Gallery Lighting'
                    : 'Switch to Daylight Studio Lighting'
                }
                aria-label="Toggle office lighting mode"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141112] transition hover:border-[#E32E2C]/40 hover:text-[#C52323]"
              >
                {lightingMode === 'day' ? (
                  <Moon className="h-4 w-4 text-[#C52323]" />
                ) : (
                  <Sun className="h-4 w-4 text-[#F96525]" />
                )}
              </button>

              <button
                type="button"
                onClick={onOpenContact}
                className="btn-3d-brand group ml-0.5 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white lg:px-5 lg:text-[13px]"
              >
                Get in Touch
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>

            {/* Mobile Audio + Lighting + Quick Contact + Hamburger */}
            <div className="flex shrink-0 items-center gap-1 md:hidden">
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141112]"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-[#E32E2C]" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-[#57534E]" />
                )}
              </button>
              <button
                type="button"
                onClick={onToggleLighting}
                aria-label="Toggle office lighting mode"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141112]"
              >
                {lightingMode === 'day' ? (
                  <Moon className="h-3.5 w-3.5 text-[#C52323]" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-[#F96525]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenContact?.();
                }}
                className="btn-3d-brand inline-flex h-8 items-center gap-0.5 rounded-full px-2 text-[10.5px] font-bold text-white"
              >
                Contact
                <ArrowUpRight className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#141112]"
                aria-label="Toggle office room menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Live 3D Corridor Walk Progress Beam (GPU-composited scaleX, zero layout reflow) */}
          <div className="h-[2.5px] w-full overflow-hidden bg-black/[0.04]">
            <div
              className="h-full w-full origin-left bg-brand-gradient transition-transform duration-150 ease-out"
              style={{ transform: `scaleX(${Math.max(0.04, Math.min(1, scrollProgress))})` }}
            />
          </div>
        </div>

        {/* Mobile Room Drawer */}
        {mobileOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
              className="pointer-events-auto fixed inset-0 -z-10 bg-black/20 backdrop-blur-[2px] md:hidden"
            />
            <div className="pointer-events-auto glass-3d-card mt-2.5 rounded-3xl p-4 shadow-2xl md:hidden">
              <div className="mb-2 flex items-center justify-between border-b border-black/[0.06] px-2 pb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#57534E]">
                  Walk To Room
                </span>
                <span className="font-mono text-[11px] font-bold text-[#C52323]">
                  {currentRoom.roomName}
                </span>
              </div>
              <nav className="flex flex-col gap-1">
                {OFFICE_ROOMS.map((room, idx) => {
                  const active = activeStageIndex === idx;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => handleRoomClick(room.id)}
                      className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-left text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-brand-gradient text-white shadow-sm'
                          : 'text-[#141112] hover:bg-[#E32E2C]/[0.06] hover:text-[#C52323]'
                      }`}
                    >
                      <span>{room.label}</span>
                      <span
                        className={`font-mono text-[10px] ${
                          active ? 'text-white/90' : 'text-[#57534E]'
                        }`}
                      >
                        {room.roomName}
                      </span>
                    </button>
                  );
                })}
              </nav>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenContact?.();
                }}
                className="btn-3d-brand mt-3 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
              >
                Get in Touch
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
});

export default Navbar;
