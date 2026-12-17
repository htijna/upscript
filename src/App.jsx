import React, { useCallback, useRef, useState } from 'react';
import OfficeWorld3D from './components/OfficeWorld3D';
import Navbar from './components/Navbar';
import OfficeTourBar from './components/OfficeTourBar';
import FrameInspectorModal from './components/FrameInspectorModal';
import { OFFICE_ROOMS, OFFICE_WALL_FRAMES } from './utils/wallFrameArt';

const MIN_Z = -105.5;
const MAX_Z = 10.2;

export default function App() {
  const targetZRef = useRef(9.4);
  const targetYawRef = useRef(0);
  const walkVelocityRef = useRef(0);

  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const [walkProgress, setWalkProgress] = useState(0);
  const [hoveredFrame, setHoveredFrame] = useState(null);
  const [selectedFrame, setSelectedFrame] = useState(null);
  const [contactSubject, setContactSubject] = useState('Web Design & Development');
  const [contactPulseSignal, setContactPulseSignal] = useState(0);

  const handleCameraUpdate = useCallback(({ progress, activeRoomIndex: idx }) => {
    setWalkProgress(progress);
    setActiveRoomIndex(idx);
  }, []);

  const navigateToRoom = useCallback((roomId) => {
    const room = OFFICE_ROOMS.find((r) => r.id === roomId);
    if (!room) return;
    walkVelocityRef.current = 0;
    setSelectedFrame(null);
    targetZRef.current = room.cameraZ;
    targetYawRef.current = 0;
  }, []);

  const handleWalkStep = useCallback((deltaZ) => {
    setSelectedFrame(null);
    targetZRef.current = Math.max(
      MIN_Z,
      Math.min(MAX_Z, targetZRef.current + deltaZ)
    );
  }, []);

  const handleSetWalkVelocity = useCallback((vel) => {
    walkVelocityRef.current = vel;
  }, []);

  const handleLookSide = useCallback((dir) => {
    walkVelocityRef.current = 0;
    setSelectedFrame(null);
    if (dir === 'left' || dir === 'right') {
      // Smart snap: smoothly align with the nearest framed artwork on that wall so you never stare at a blank wall!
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
  }, []);

  const handleOpenContactWithSubject = useCallback(
    (subject = 'General Inquiry', modalKind = 'contact') => {
      walkVelocityRef.current = 0;
      setContactSubject(subject);
      if (modalKind === 'internships') {
        const internFrame = OFFICE_WALL_FRAMES.find((f) => f.id === 'intern-cohort');
        targetZRef.current = -62.5;
        setSelectedFrame(internFrame);
      } else {
        const contactFrame = OFFICE_WALL_FRAMES.find(
          (f) => f.id === 'contact-form-frame'
        );
        targetZRef.current = -101.0;
        setSelectedFrame(contactFrame);
      }
    },
    []
  );

  const triggerSignalPulse = useCallback(() => {
    setContactPulseSignal((n) => n + 1);
    setTimeout(() => setContactPulseSignal(0), 3400);
  }, []);

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#f8f5f3] text-[#141112]">
      {/* Pure 100% Full-Screen 3D UpScripts Office with All 18 Title & Content Frames Physically Mounted on Both Walls */}
      <OfficeWorld3D
        targetZRef={targetZRef}
        targetYawRef={targetYawRef}
        walkVelocityRef={walkVelocityRef}
        selectedFrame={selectedFrame}
        contactPulseSignal={contactPulseSignal}
        onSelectFrame={setSelectedFrame}
        onHoverFrame={setHoveredFrame}
        onCameraUpdate={handleCameraUpdate}
      />

      {/* Floating 3D Spatial Capsule Navbar */}
      <Navbar
        activeStageIndex={activeRoomIndex}
        scrollProgress={walkProgress}
        onNavigateRoom={navigateToRoom}
        onOpenContact={() => handleOpenContactWithSubject('General Inquiry', 'contact')}
      />

      {/* Compact Single-Row Bottom Walkthrough Bar */}
      {!selectedFrame && (
        <OfficeTourBar
          activeRoomIndex={activeRoomIndex}
          hoveredFrame={hoveredFrame}
          onWalkStep={handleWalkStep}
          onSetWalkVelocity={handleSetWalkVelocity}
          onLookSide={handleLookSide}
          onOpenFooterInfo={() =>
            setSelectedFrame({
              id: 'footer-info',
              kind: 'footer',
              title: 'UpScripts',
              side: 'left',
              z: targetZRef.current,
            })
          }
        />
      )}

      {/* Interactive Inspector / Action Sheet — opens when clicking any 3D wall frame or CTA */}
      <FrameInspectorModal
        frame={selectedFrame}
        contactSubject={contactSubject}
        onClose={() => setSelectedFrame(null)}
        onOpenContactWithSubject={handleOpenContactWithSubject}
        onJumpToRoom={navigateToRoom}
        onSignalPulse={triggerSignalPulse}
      />
    </div>
  );
}
