import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import OfficeWorld3D from './components/OfficeWorld3D';
import Navbar from './components/Navbar';
import OfficeTourBar from './components/OfficeTourBar';
import SplashPreloader from './components/SplashPreloader';
import AccessibleOfficeContent from './components/AccessibleOfficeContent';
import {
  OFFICE_ROOMS,
  OFFICE_WALL_FRAMES,
  CORRIDOR_MIN_Z,
  CORRIDOR_MAX_Z,
} from './utils/wallFrameArt';
import { CONTACT_SUBJECTS } from './data/siteData';
import { soundFx } from './utils/soundFx';

const ROOM_PAGE_TITLES = [
  'UpScripts — IT Services & Online Internships | Thrissur, Kerala',
  'IT Services — Web, Networking & Cybersecurity | UpScripts',
  'Portfolio & Case Studies | UpScripts Thrissur',
  '3-Month Online Student Internships | UpScripts',
  'About UpScripts | Thrissur, Kerala',
  'Contact UpScripts | Start a Project or Internship',
];

// Code-split modals so mobile browsers only download them when opened
const FrameInspectorModal = lazy(() => import('./components/FrameInspectorModal'));
const OfficeFloorplanModal = lazy(() => import('./components/OfficeFloorplanModal'));
const QuickReadModal = lazy(() => import('./components/QuickReadModal'));

const MIN_Z = CORRIDOR_MIN_Z;
const MAX_Z = CORRIDOR_MAX_Z;

export default function App() {
  const targetZRef = useRef(10.2);
  const targetYawRef = useRef(0);
  const walkVelocityRef = useRef(0);
  const zoomedFrameRef = useRef(null);
  const soundEnabledRef = useRef(false);
  const pulseTimerRef = useRef(null);

  const [sceneReady, setSceneReady] = useState(false);
  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const [visitedRooms, setVisitedRooms] = useState(() => new Set([0]));
  const [walkProgress, setWalkProgress] = useState(0);
  const [hoveredFrame, setHoveredFrame] = useState(null);

  const [lightingMode, setLightingMode] = useState('day'); // 'day' | 'evening'
  const [soundEnabled, setSoundEnabled] = useState(false); // strictly muted by default
  const [tourActive, setTourActive] = useState(false);
  const [floorplanOpen, setFloorplanOpen] = useState(false);
  const [quickReadOpen, setQuickReadOpen] = useState(false);

  const [zoomedFrame, setZoomedFrame] = useState(null);
  const [modalFrame, setModalFrame] = useState(null);
  const [contactSubject, setContactSubject] = useState('Web Design & Development');
  const [contactPulseSignal, setContactPulseSignal] = useState(0);

  // Safety timeout so SplashPreloader always dismisses smoothly even on slow GPUs
  useEffect(() => {
    const safety = setTimeout(() => setSceneReady(true), 1600);
    return () => {
      clearTimeout(safety);
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    soundFx.setEnabled(next);
    setSoundEnabled(next);
  }, []);

  const handleToggleLighting = useCallback(() => {
    soundFx.playToggle(true);
    setLightingMode((m) => (m === 'day' ? 'evening' : 'day'));
  }, []);

  const handleZoomFrame = useCallback((nextFrame) => {
    const prev = zoomedFrameRef.current;
    if (nextFrame?.id === prev?.id) return;
    zoomedFrameRef.current = nextFrame;
    if (nextFrame) {
      soundFx.playZoomIn();
    } else if (prev) {
      soundFx.playZoomOut();
    }
    setZoomedFrame(nextFrame);
  }, []);

  const handleCameraUpdate = useCallback(({ progress, activeRoomIndex: idx }) => {
    setWalkProgress(progress);
    setActiveRoomIndex(idx);
    setVisitedRooms((prev) => {
      if (prev.has(idx)) return prev;
      const next = new Set(prev);
      next.add(idx);
      return next;
    });
  }, []);

  const navigateToRoom = useCallback(
    (roomId) => {
      const room = OFFICE_ROOMS.find((r) => r.id === roomId);
      if (!room) return;
      walkVelocityRef.current = 0;
      setTourActive(false);
      handleZoomFrame(null);
      setModalFrame(null);
      setFloorplanOpen(false);
      setQuickReadOpen(false);
      targetZRef.current = room.cameraZ;
      targetYawRef.current = 0;
    },
    [handleZoomFrame]
  );

  const handleWalkStep = useCallback(
    (deltaZ) => {
      setTourActive(false);
      handleZoomFrame(null);
      targetYawRef.current *= 0.35;
      targetZRef.current = Math.max(
        MIN_Z,
        Math.min(MAX_Z, targetZRef.current + deltaZ)
      );
    },
    [handleZoomFrame]
  );

  const handleSetWalkVelocity = useCallback((vel) => {
    if (vel !== 0) setTourActive(false);
    walkVelocityRef.current = vel;
  }, []);

  const handleLookSide = useCallback(
    (dir) => {
      walkVelocityRef.current = 0;
      setTourActive(false);
      handleZoomFrame(null);
      if (dir === 'left' || dir === 'right') {
        const candidates = OFFICE_WALL_FRAMES.filter((f) => f.side === dir);
        const currentZ = targetZRef.current;
        let nearest = candidates[0];
        let bestDist = Infinity;
        for (const f of candidates) {
          const d = Math.abs(f.z - currentZ);
          if (d < bestDist) {
            bestDist = d;
            nearest = f;
          }
        }
        if (nearest) {
          targetZRef.current = nearest.z;
        }
        targetYawRef.current = dir === 'left' ? Math.PI / 2 : -Math.PI / 2;
      } else {
        targetYawRef.current = 0;
      }
    },
    [handleZoomFrame]
  );

  const handleStepZoomFrame = useCallback((dir) => {
    const curr = zoomedFrameRef.current;
    if (!curr) return;
    const idx = OFFICE_WALL_FRAMES.findIndex((f) => f.id === curr.id);
    if (idx < 0) return;
    const next =
      OFFICE_WALL_FRAMES[
        (idx + dir + OFFICE_WALL_FRAMES.length) % OFFICE_WALL_FRAMES.length
      ];
    setTourActive(false);
    targetZRef.current = next.z;
    zoomedFrameRef.current = next;
    soundFx.playZoomIn();
    setZoomedFrame(next);
  }, []);

  useEffect(() => {
    if (!zoomedFrame || modalFrame || floorplanOpen || quickReadOpen) return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') handleStepZoomFrame(1);
      if (e.key === 'ArrowLeft') handleStepZoomFrame(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedFrame, modalFrame, floorplanOpen, quickReadOpen, handleStepZoomFrame]);

  const handleOpenContactWithSubject = useCallback(
    (subject = 'General Inquiry', modalKind = 'contact') => {
      walkVelocityRef.current = 0;
      zoomedFrameRef.current = null;
      setZoomedFrame(null);
      setTourActive(false);
      setFloorplanOpen(false);
      setQuickReadOpen(false);
      setContactSubject(subject);
      soundFx.playToggle(true);
      if (modalKind === 'internships') {
        const internFrame = OFFICE_WALL_FRAMES.find((f) => f.id === 'intern-cohort');
        targetZRef.current = -62.5;
        setModalFrame(internFrame);
      } else {
        const contactFrame = OFFICE_WALL_FRAMES.find(
          (f) => f.id === 'contact-form-frame'
        );
        targetZRef.current = -101.0;
        setModalFrame(contactFrame);
      }
    },
    []
  );

  const handleTriggerFrameAction = useCallback(
    (frame) => {
      if (!frame) return;
      if (frame.kind === 'hero' || frame.kind === 'console') {
        navigateToRoom('services');
      } else if (frame.kind === 'service' && frame.payload) {
        handleOpenContactWithSubject(frame.payload.title, 'contact');
      } else if (frame.kind === 'portfolio' && frame.payload) {
        const map = {
          'Web Apps': 'Web Design & Development',
          Cybersecurity: 'Cybersecurity Testing',
          Networking: 'Network Design & Troubleshooting',
          Automation: 'Digital Transformation',
        };
        handleOpenContactWithSubject(
          map[frame.payload.category] || 'General Inquiry',
          'contact'
        );
      } else if (frame.kind === 'internships') {
        handleOpenContactWithSubject('Internship Application', 'internships');
      } else if (frame.kind === 'about' || frame.kind === 'contact') {
        handleOpenContactWithSubject('General Inquiry', 'contact');
      }
    },
    [handleOpenContactWithSubject, navigateToRoom]
  );

  const handleSelectFrameFromMap = useCallback(
    (frame) => {
      walkVelocityRef.current = 0;
      setTourActive(false);
      setModalFrame(null);
      targetZRef.current = frame.z;
      handleZoomFrame(frame);
    },
    [handleZoomFrame]
  );

  const triggerSignalPulse = useCallback(() => {
    if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    setContactPulseSignal((n) => n + 1);
    pulseTimerRef.current = setTimeout(() => {
      setContactPulseSignal(0);
      pulseTimerRef.current = null;
    }, 3400);
  }, []);

  const handleStopTour = useCallback(() => setTourActive(false), []);
  const handleDoorOpen = useCallback(() => soundFx.playDoorSwoosh(), []);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleOpenGeneralContact = useCallback(
    () => handleOpenContactWithSubject('General Inquiry', 'contact'),
    [handleOpenContactWithSubject]
  );
  const handleToggleTour = useCallback(() => {
    handleZoomFrame(null);
    soundFx.playToggle(true);
    setTourActive((v) => !v);
  }, [handleZoomFrame]);
  const handleOpenFloorplan = useCallback(() => {
    setTourActive(false);
    soundFx.playToggle(true);
    setFloorplanOpen(true);
  }, []);
  const handleOpenQuickRead = useCallback(() => {
    setTourActive(false);
    soundFx.playToggle(true);
    setQuickReadOpen(true);
  }, []);
  const handleExitZoom = useCallback(() => handleZoomFrame(null), [handleZoomFrame]);
  const handleOpenFooterInfo = useCallback(() => {
    setTourActive(false);
    soundFx.playToggle(true);
    setModalFrame({
      id: 'footer-info',
      kind: 'footer',
      title: 'UpScripts',
      side: 'left',
      z: targetZRef.current,
    });
  }, []);
  const handleCloseFloorplan = useCallback(() => setFloorplanOpen(false), []);
  const handleCloseQuickRead = useCallback(() => setQuickReadOpen(false), []);
  const handleCloseModal = useCallback(() => setModalFrame(null), []);
  const handleSubmitSuccess = useCallback(() => soundFx.playChime(), []);

  useEffect(() => {
    const title = ROOM_PAGE_TITLES[activeRoomIndex] || ROOM_PAGE_TITLES[0];
    if (document.title !== title) document.title = title;
  }, [activeRoomIndex]);

  // Support deep links from static SEO subpages (e.g. /?room=services or /?room=contact&action=contact)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    const actionParam = params.get('action');
    const subjectParam = params.get('subject');
    if (!roomParam && !actionParam) return;

    if (actionParam === 'internships') {
      handleOpenContactWithSubject('Internship Application', 'internships');
    } else if (actionParam === 'contact') {
      const validSubject =
        subjectParam && CONTACT_SUBJECTS.includes(subjectParam)
          ? subjectParam
          : 'General Inquiry';
      handleOpenContactWithSubject(validSubject, 'contact');
    } else if (roomParam) {
      navigateToRoom(roomParam);
    }

    if (window.history?.replaceState) {
      window.history.replaceState(null, '', '/');
    }
  }, [handleOpenContactWithSubject, navigateToRoom]);

  const isAnyOverlayOpen = Boolean(modalFrame) || floorplanOpen || quickReadOpen;

  return (
    <div
      className={`relative h-[100dvh] w-screen overflow-hidden transition-colors duration-500 ${
        lightingMode === 'evening' ? 'bg-[#141011]' : 'bg-[#f8f5f3]'
      } text-[#141112]`}
    >
      {/* Branded Splash Preloader (auto-fades once WebGL renders first frame) */}
      <SplashPreloader ready={sceneReady} />

      {/* Semantic Accessible Text Mirror of the 3D Wall Frames (WCAG + Search Indexing) */}
      <AccessibleOfficeContent
        onOpenContactWithSubject={handleOpenContactWithSubject}
        onOpenQuickRead={handleOpenQuickRead}
      />

      {/* Full-Screen 3D UpScripts Office */}
      <OfficeWorld3D
        targetZRef={targetZRef}
        targetYawRef={targetYawRef}
        walkVelocityRef={walkVelocityRef}
        zoomedFrame={zoomedFrame}
        modalOpen={isAnyOverlayOpen}
        lightingMode={lightingMode}
        tourActive={tourActive}
        contactPulseSignal={contactPulseSignal}
        onZoomFrame={handleZoomFrame}
        onStepZoomFrame={handleStepZoomFrame}
        onHoverFrame={setHoveredFrame}
        onTriggerFrameAction={handleTriggerFrameAction}
        onStopTour={handleStopTour}
        onDoorOpen={handleDoorOpen}
        onReady={handleSceneReady}
        onCameraUpdate={handleCameraUpdate}
      />

      {/* Floating 3D Spatial Capsule Navbar */}
      <Navbar
        activeStageIndex={activeRoomIndex}
        scrollProgress={walkProgress}
        lightingMode={lightingMode}
        soundEnabled={soundEnabled}
        onToggleLighting={handleToggleLighting}
        onToggleSound={handleToggleSound}
        onNavigateRoom={navigateToRoom}
        onOpenContact={handleOpenGeneralContact}
      />

      {/* Compact Bottom Controls (Tour + Map + Quick Read + Walk / Zoom Controls) */}
      {!isAnyOverlayOpen && (
        <OfficeTourBar
          activeRoomIndex={activeRoomIndex}
          visitedCount={visitedRooms.size}
          hoveredFrame={hoveredFrame}
          zoomedFrame={zoomedFrame}
          tourActive={tourActive}
          onToggleTour={handleToggleTour}
          onOpenFloorplan={handleOpenFloorplan}
          onOpenQuickRead={handleOpenQuickRead}
          onWalkStep={handleWalkStep}
          onSetWalkVelocity={handleSetWalkVelocity}
          onLookSide={handleLookSide}
          onExitZoom={handleExitZoom}
          onStepZoomFrame={handleStepZoomFrame}
          onTriggerFrameAction={handleTriggerFrameAction}
          onOpenFooterInfo={handleOpenFooterInfo}
        />
      )}

      {/* Lazy-loaded Modals (downloaded & mounted strictly on demand) */}
      <Suspense fallback={null}>
        {floorplanOpen && (
          <OfficeFloorplanModal
            isOpen={floorplanOpen}
            activeRoomIndex={activeRoomIndex}
            visitedRooms={visitedRooms}
            onClose={handleCloseFloorplan}
            onSelectRoom={navigateToRoom}
            onSelectFrame={handleSelectFrameFromMap}
          />
        )}

        {quickReadOpen && (
          <QuickReadModal
            isOpen={quickReadOpen}
            onClose={handleCloseQuickRead}
            onOpenContactWithSubject={handleOpenContactWithSubject}
          />
        )}

        {modalFrame && (
          <FrameInspectorModal
            frame={modalFrame}
            contactSubject={contactSubject}
            onClose={handleCloseModal}
            onSignalPulse={triggerSignalPulse}
            onSubmitSuccess={handleSubmitSuccess}
          />
        )}
      </Suspense>
    </div>
  );
}
