import React, { useEffect, useState } from 'react';

/**
 * Brief branded splash preloader that cleanly masks initial WebGL + wall-texture
 * generation, then cross-fades out smoothly once the 3D office is ready.
 */
export default function SplashPreloader({ ready = false }) {
  const [fading, setFading] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const fadeTimer = setTimeout(() => setFading(true), 220);
    const removeTimer = setTimeout(() => setUnmounted(true), 760);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, [ready]);

  if (unmounted) return null;

  return (
    <div
      aria-label="Loading UpScripts 3D Office"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center text-center">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-[#E32E2C]/15 bg-white shadow-[0_18px_46px_-14px_rgba(227,46,44,0.28)]">
          <img
            src="/logo.png"
            alt="UpScripts logo"
            className="h-11 w-auto object-contain"
          />
        </div>

        <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-[#141112]">
          Up<span className="text-brand-gradient">Scripts</span>
          <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#F96525]" />
        </h1>

        <p className="mt-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#57534E]">
          Opening 3D Office • Thrissur
        </p>

        {/* Smooth loading progress bar */}
        <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-black/[0.06]">
          <div
            className={`h-full rounded-full bg-brand-gradient transition-all duration-500 ease-out ${
              ready ? 'w-full' : 'w-2/3'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
