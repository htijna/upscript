import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  OFFICE_WALL_FRAMES,
  OFFICE_ROOMS,
  CORRIDOR_MIN_Z,
  CORRIDOR_MAX_Z,
  createWallFrameTexture,
  createRoomSignTexture,
  createEntranceDoorSignTextures,
} from '../utils/wallFrameArt';
import {
  createOfficePlantFactory,
  mergeIndexedGeometries,
  disposeTexture,
} from '../utils/officePlants';

const TOUR_WAYPOINTS = [
  { z: 10.2, yaw: 0, duration: 1.8 },
  { z: 2.2, yaw: 0, duration: 2.6 }, // Glide through opening glass doors
  { z: -1.8, yaw: 0.72, duration: 2.8 }, // Peek Left Lobby Welcome frame
  { z: -1.8, yaw: -0.72, duration: 2.6 }, // Peek Right Lobby Console frame
  { z: -13.0, yaw: 0, duration: 3.4 }, // Enter Services Studio
  { z: -16.5, yaw: 0.65, duration: 2.4 },
  { z: -23.0, yaw: -0.65, duration: 2.8 },
  { z: -29.5, yaw: 0.6, duration: 2.6 },
  { z: -38.0, yaw: 0, duration: 3.0 }, // Enter Portfolio Gallery
  { z: -41.5, yaw: 0.65, duration: 2.4 },
  { z: -48.0, yaw: -0.65, duration: 2.8 },
  { z: -54.5, yaw: 0.6, duration: 2.4 },
  { z: -66.5, yaw: -0.55, duration: 3.4 }, // Internship Lab
  { z: -66.5, yaw: 0.55, duration: 2.4 },
  { z: -85.5, yaw: 0.45, duration: 3.6 }, // Executive Boardroom
  { z: -85.5, yaw: -0.45, duration: 2.4 },
  { z: -104.0, yaw: 0, duration: 3.6 }, // Client Consultation Lounge
];

const isUvInCtaBar = (uv) =>
  Boolean(uv && uv.x >= 0.045 && uv.x <= 0.955 && uv.y >= 0.05 && uv.y <= 0.145);

/**
 * Full-Screen 3D First-Person UpScripts Office Walkthrough.
 * Features:
 *  - 18 physical 3D wall photo frames with dynamic Ultra-HD texture upgrade on zoom
 *  - Clickable UV-raycast CTA bar directly on zoomed wall frames
 *  - Smooth Daylight / Evening Gallery lighting interpolation + picture-lamp glow cones
 *  - Auto-Guided Office Tour with instant manual override
 *  - Low-profile minimalist 3D office props (benches, boardroom table & chairs, sofas, plants)
 */
const OfficeWorld3D = React.memo(function OfficeWorld3D({
  targetZRef,
  targetYawRef,
  walkVelocityRef,
  zoomedFrame,
  modalOpen = false,
  lightingMode = 'day',
  tourActive = false,
  contactPulseSignal = 0,
  onZoomFrame,
  onStepZoomFrame,
  onHoverFrame,
  onTriggerFrameAction,
  onStopTour,
  onDoorOpen,
  onReady,
  onCameraUpdate,
}) {
  const containerRef = useRef(null);
  const callbacksRef = useRef({
    onZoomFrame,
    onStepZoomFrame,
    onHoverFrame,
    onTriggerFrameAction,
    onStopTour,
    onDoorOpen,
    onReady,
    onCameraUpdate,
  });
  const stateRef = useRef({
    zoomedFrame,
    modalOpen,
    lightingMode,
    tourActive,
    contactPulseSignal,
  });
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    callbacksRef.current = {
      onZoomFrame,
      onStepZoomFrame,
      onHoverFrame,
      onTriggerFrameAction,
      onStopTour,
      onDoorOpen,
      onReady,
      onCameraUpdate,
    };
  }, [
    onZoomFrame,
    onStepZoomFrame,
    onHoverFrame,
    onTriggerFrameAction,
    onStopTour,
    onDoorOpen,
    onReady,
    onCameraUpdate,
  ]);

  useEffect(() => {
    stateRef.current = {
      zoomedFrame,
      modalOpen,
      lightingMode,
      tourActive,
      contactPulseSignal,
    };
  }, [zoomedFrame, modalOpen, lightingMode, tourActive, contactPulseSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initW = window.innerWidth;
    const initH = window.innerHeight;
    let isMobile = initW < 768;
    const hwCores = navigator.hardwareConcurrency || 4;
    const devMem = navigator.deviceMemory || 4;
    const saveData = Boolean(navigator.connection?.saveData);
    const isLowEnd = isMobile && (hwCores <= 4 || devMem <= 3 || saveData);
    const prefersReducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isLowEnd,
        alpha: false,
        stencil: false,
        powerPreference: isLowEnd ? 'default' : 'high-performance',
      });
    } catch {
      setWebglError(true);
      callbacksRef.current.onReady?.();
      return;
    }

    const maxAniso = Math.min(
      isLowEnd ? 1 : isMobile ? 4 : 12,
      renderer.capabilities.getMaxAnisotropy?.() || 4
    );
    let walkDprCap = isLowEnd ? 1.15 : isMobile ? 1.35 : 2;
    const getTargetDpr = (zoomed) =>
      Math.min(
        window.devicePixelRatio || 1,
        zoomed ? (isLowEnd ? 1.5 : isMobile ? 1.85 : 2) : walkDprCap
      );
    let currentDpr = getTargetDpr(false);

    renderer.setPixelRatio(currentDpr);
    renderer.setSize(initW, initH);
    renderer.setClearColor(0xf8f5f3, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const dayBg = new THREE.Color(0xf8f5f3);
    const nightBg = new THREE.Color(0x141011);
    const dayWall = new THREE.Color(0xf6f2ef);
    const nightWall = new THREE.Color(0x282121);
    const dayWhite = new THREE.Color(0xffffff);
    const nightWhite = new THREE.Color(0x3a3231);
    const dayFloorTint = new THREE.Color(0xffffff);
    const nightFloorTint = new THREE.Color(0x4b4241);
    const dayHemiGround = new THREE.Color(0xf2e3dc);
    const nightHemiGround = new THREE.Color(0x3d1e18);
    const daySkylight = new THREE.Color(0xffffff);
    const nightSkylight = new THREE.Color(0x422b47);
    const dayPlenum = new THREE.Color(0xe8e0db);
    const nightPlenum = new THREE.Color(0x211a1c);
    const daySoffit = new THREE.Color(0xf0e9e5);
    const nightSoffit = new THREE.Color(0x261f20);
    const dayCeilingFin = new THREE.Color(0xfbf9f7);
    const nightCeilingFin = new THREE.Color(0x3a3132);
    const dayCeilingTrim = new THREE.Color(0xd2c8c2);
    const nightCeilingTrim = new THREE.Color(0x2e2627);
    const dayCoveLed = new THREE.Color(0xfff6ee);
    const nightCoveLed = new THREE.Color(0xffb48a);
    const dayDownlight = new THREE.Color(0xffffff);
    const nightDownlight = new THREE.Color(0xffd4b5);

    const baseFogDensity = isLowEnd ? 0.02 : isMobile ? 0.0175 : 0.0155;
    const scene = new THREE.Scene();
    scene.background = dayBg.clone();
    scene.fog = new THREE.FogExp2(0xf8f5f3, baseFogDensity);

    const camera = new THREE.PerspectiveCamera(
      isMobile ? (initW / initH < 0.6 ? 78 : 70) : 60,
      initW / initH,
      0.1,
      isLowEnd ? 78 : isMobile ? 95 : 145
    );
    camera.position.set(0, 1.92, 10.6);

    // ===== ARCHITECTURAL OFFICE LIGHTING =====
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xf2e3dc, 1.5);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffaf6, 1.45);
    sunLight.position.set(5, 14, 12);
    scene.add(sunLight);

    const playerLight = new THREE.PointLight(0xffffff, 18, 30);
    const playerWarmAccent = new THREE.PointLight(0xf96525, 11, 24);
    scene.add(playerLight, playerWarmAccent);

    const activeTextures = new Set();
    let isDisposed = false;

    // Brand gradient texture
    const gradCanvas = document.createElement('canvas');
    gradCanvas.width = 256;
    gradCanvas.height = 256;
    const gCtx = gradCanvas.getContext('2d', { alpha: false });
    const grad = gCtx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0.0, '#A61F1F');
    grad.addColorStop(0.35, '#C52323');
    grad.addColorStop(0.68, '#E32E2C');
    grad.addColorStop(1.0, '#F96525');
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 256, 256);
    const brandGradTex = new THREE.CanvasTexture(gradCanvas);
    brandGradTex.colorSpace = THREE.SRGBColorSpace;
    activeTextures.add(brandGradTex);

    // Architectural terrazzo tile floor texture
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 256;
    floorCanvas.height = 256;
    const fCtx = floorCanvas.getContext('2d', { alpha: false });
    fCtx.fillStyle = '#FFFFFF';
    fCtx.fillRect(0, 0, 256, 256);
    fCtx.strokeStyle = 'rgba(166, 31, 31, 0.09)';
    fCtx.lineWidth = 1.5;
    for (let i = 0; i <= 256; i += 64) {
      fCtx.beginPath();
      fCtx.moveTo(i, 0);
      fCtx.lineTo(i, 256);
      fCtx.stroke();
      fCtx.beginPath();
      fCtx.moveTo(0, i);
      fCtx.lineTo(256, i);
      fCtx.stroke();
    }
    const floorTex = new THREE.CanvasTexture(floorCanvas);
    floorTex.wrapS = THREE.RepeatWrapping;
    floorTex.wrapT = THREE.RepeatWrapping;
    floorTex.repeat.set(5, 48);
    floorTex.colorSpace = THREE.SRGBColorSpace;
    floorTex.anisotropy = maxAniso;
    activeTextures.add(floorTex);

    // Soft downward picture-light gradient wash texture for wall frames
    const washCanvas = document.createElement('canvas');
    washCanvas.width = 128;
    washCanvas.height = 128;
    const wCtx = washCanvas.getContext('2d');
    const wGrad = wCtx.createRadialGradient(64, 0, 4, 64, 16, 118);
    wGrad.addColorStop(0, 'rgba(255, 196, 152, 0.65)');
    wGrad.addColorStop(0.45, 'rgba(249, 101, 37, 0.22)');
    wGrad.addColorStop(1, 'rgba(249, 101, 37, 0)');
    wCtx.fillStyle = wGrad;
    wCtx.fillRect(0, 0, 128, 128);
    const lightWashTex = new THREE.CanvasTexture(washCanvas);
    activeTextures.add(lightWashTex);

    // Centered circular radial glow texture for the lobby logo pedestal floor pool
    const radialCanvas = document.createElement('canvas');
    radialCanvas.width = 64;
    radialCanvas.height = 64;
    const rCtx = radialCanvas.getContext('2d');
    const rGrad = rCtx.createRadialGradient(32, 32, 2, 32, 32, 31);
    rGrad.addColorStop(0, 'rgba(249, 101, 37, 0.55)');
    rGrad.addColorStop(0.5, 'rgba(227, 46, 44, 0.2)');
    rGrad.addColorStop(1, 'rgba(227, 46, 44, 0)');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(0, 0, 64, 64);
    const pedestalGlowTex = new THREE.CanvasTexture(radialCanvas);
    activeTextures.add(pedestalGlowTex);

    const floorMat = isLowEnd
      ? new THREE.MeshLambertMaterial({ map: floorTex, color: 0xffffff })
      : isMobile
      ? new THREE.MeshStandardMaterial({
          map: floorTex,
          color: 0xffffff,
          roughness: 0.28,
          metalness: 0.05,
        })
      : new THREE.MeshPhysicalMaterial({
          map: floorTex,
          color: 0xffffff,
          roughness: 0.2,
          metalness: 0.05,
          clearcoat: 0.62,
          clearcoatRoughness: 0.14,
        });

    const whiteWallMat = isLowEnd
      ? new THREE.MeshLambertMaterial({ color: 0xffffff })
      : new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.45,
          metalness: 0.02,
        });

    const galleryWallMat = isLowEnd
      ? new THREE.MeshLambertMaterial({ color: 0xf6f2ef })
      : new THREE.MeshStandardMaterial({
          color: 0xf6f2ef,
          roughness: 0.52,
          metalness: 0.01,
        });

    const crispMatBoardMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const upholsteryMat = new THREE.MeshStandardMaterial({
      color: 0xede6e2,
      roughness: 0.72,
      metalness: 0.02,
    });

    const darkFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1b1817,
      roughness: 0.3,
      metalness: 0.52,
    });

    const brandGlossMat = isMobile
      ? new THREE.MeshStandardMaterial({
          map: brandGradTex,
          roughness: 0.25,
          metalness: 0.18,
        })
      : new THREE.MeshPhysicalMaterial({
          map: brandGradTex,
          roughness: 0.2,
          metalness: 0.16,
          clearcoat: 0.9,
        });

    const glassMat = isMobile
      ? new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.12,
          metalness: 0.06,
          transparent: true,
          opacity: 0.24,
        })
      : new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.06,
          metalness: 0.04,
          transparent: true,
          opacity: 0.24,
          clearcoat: 1.0,
        });

    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xe32e2c });
    const warmLedMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const coveLedMat = new THREE.MeshBasicMaterial({ color: dayCoveLed.clone() });
    const downlightMat = new THREE.MeshBasicMaterial({ color: dayDownlight.clone() });
    const brandPortalMat = new THREE.MeshBasicMaterial({ map: brandGradTex });

    // Soft fine longitudinal acoustic rib texture for the recessed pearl-stone ceiling coffer
    const plenumCanvas = document.createElement('canvas');
    plenumCanvas.width = 128;
    plenumCanvas.height = 128;
    const pCtx = plenumCanvas.getContext('2d');
    pCtx.fillStyle = '#f2ece8';
    pCtx.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) {
      pCtx.fillStyle = x % 16 === 0 ? '#e3dbd6' : '#ebe4e0';
      pCtx.fillRect(x, 0, 2, 128);
    }
    const plenumTex = new THREE.CanvasTexture(plenumCanvas);
    plenumTex.wrapS = THREE.RepeatWrapping;
    plenumTex.wrapT = THREE.RepeatWrapping;
    plenumTex.repeat.set(8, 32);
    plenumTex.colorSpace = THREE.SRGBColorSpace;
    plenumTex.anisotropy = maxAniso;
    activeTextures.add(plenumTex);

    // Smooth airy architectural daylight gradient for the continuous central sky-spine
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 256;
    skyCanvas.height = 64;
    const sCtx = skyCanvas.getContext('2d');
    const sGrad = sCtx.createLinearGradient(0, 0, 256, 0);
    sGrad.addColorStop(0.0, '#b4d7fa');
    sGrad.addColorStop(0.24, '#e3f1ff');
    sGrad.addColorStop(0.5, '#f9fcff');
    sGrad.addColorStop(0.76, '#e3f1ff');
    sGrad.addColorStop(1.0, '#b4d7fa');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 64);
    const sWave = sCtx.createLinearGradient(0, 0, 0, 64);
    sWave.addColorStop(0.0, 'rgba(180, 212, 245, 0.14)');
    sWave.addColorStop(0.5, 'rgba(255, 255, 255, 0.0)');
    sWave.addColorStop(1.0, 'rgba(180, 212, 245, 0.14)');
    sCtx.fillStyle = sWave;
    sCtx.fillRect(0, 0, 256, 64);
    const skySpineTex = new THREE.CanvasTexture(skyCanvas);
    skySpineTex.wrapS = THREE.ClampToEdgeWrapping;
    skySpineTex.wrapT = THREE.RepeatWrapping;
    skySpineTex.repeat.set(1, 10);
    skySpineTex.colorSpace = THREE.SRGBColorSpace;
    activeTextures.add(skySpineTex);

    const skylightMat = new THREE.MeshBasicMaterial({
      map: skySpineTex,
      color: daySkylight.clone(),
    });
    const ceilingPlenumMat = isLowEnd
      ? new THREE.MeshLambertMaterial({ map: plenumTex, color: dayPlenum.clone() })
      : new THREE.MeshStandardMaterial({
          map: plenumTex,
          color: dayPlenum.clone(),
          roughness: 0.78,
          metalness: 0.02,
        });
    const soffitMat = isLowEnd
      ? new THREE.MeshLambertMaterial({ color: daySoffit.clone() })
      : new THREE.MeshStandardMaterial({
          color: daySoffit.clone(),
          roughness: 0.56,
          metalness: 0.01,
        });
    const ceilingFinMat = new THREE.MeshStandardMaterial({
      color: dayCeilingFin.clone(),
      roughness: 0.36,
      metalness: 0.04,
    });
    const ceilingTrimMat = new THREE.MeshStandardMaterial({
      color: dayCeilingTrim.clone(),
      roughness: 0.42,
      metalness: 0.14,
    });

    // Load uploaded UpScripts Logo
    const textureLoader = new THREE.TextureLoader();
    const logoTex = textureLoader.load('/logo.png');
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = maxAniso;
    activeTextures.add(logoTex);
    const logoMat = new THREE.MeshBasicMaterial({
      map: logoTex,
      transparent: true,
      alphaTest: 0.05,
      side: THREE.DoubleSide,
    });

    // ===== CONTINUOUS ARCHITECTURAL OFFICE CORRIDOR SHELL =====
    const WALL_X = 6.3;
    const FRAME_Y = 2.22; // Elevated cleanly so low-profile props never overlap a wall frame
    const officeShell = new THREE.Group();
    scene.add(officeShell);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2 + 0.4, 150), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -56);
    officeShell.add(floor);

    const railL = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 138), ledStripMat);
    railL.rotation.x = -Math.PI / 2;
    railL.position.set(-1.35, 0.008, -54);
    const railR = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 138), ledStripMat);
    railR.rotation.x = -Math.PI / 2;
    railR.position.set(1.35, 0.008, -54);
    officeShell.add(railL, railR);

    // ===== BRIGHT SCULPTED COFFERED & HALO-RING CEILING (ZERO BLACK BOXES) =====
    //  1. Recessed warm pearl-stone acoustic coffer (y = 5.28) with fine linear texture
    //  2. Dropped warm-alabaster perimeter soffits with satin trim, glowing cove LEDs & circular downlights
    //  3. Continuous seamless daylight sky-spine bordered by twin hairline UpScripts gradient lines
    //  4. Slim longitudinal satin-white linear acoustic fins (no cross-grid or dark boxes)
    //  5. Floating circular LED halo ring pendants centered along each room
    const CEIL_LEN = 134;
    const CEIL_Z = -48;
    const PORTAL_ZS = [4.2, -11.0, -36.0, -60.5, -80.0, -99.5];
    const HALO_ZS = [7.6, -6.2, -19.5, -29.5, -44.75, -51.25, -66.5, -85.5, -105.5];

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(8.5, CEIL_LEN), ceilingPlenumMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 5.28, CEIL_Z);
    officeShell.add(ceiling);

    // Continuous seamless central daylight sky-spine (no crossbars or black frame rails)
    const skySpine = new THREE.Mesh(new THREE.PlaneGeometry(1.9, CEIL_LEN), skylightMat);
    skySpine.rotation.x = Math.PI / 2;
    skySpine.position.set(0, 5.25, CEIL_Z);

    // Hairline UpScripts gradient accent ribbons & soft linear LED glow edging the sky-spine
    const spineAccentGeo = new THREE.PlaneGeometry(0.036, CEIL_LEN);
    const spineAccentL = new THREE.Mesh(spineAccentGeo, brandPortalMat);
    spineAccentL.rotation.x = Math.PI / 2;
    spineAccentL.position.set(-0.98, 5.242, CEIL_Z);
    const spineAccentR = new THREE.Mesh(spineAccentGeo, brandPortalMat);
    spineAccentR.rotation.x = Math.PI / 2;
    spineAccentR.position.set(0.98, 5.242, CEIL_Z);

    const spineLedGeo = new THREE.PlaneGeometry(0.038, CEIL_LEN);
    const spineLedL = new THREE.Mesh(spineLedGeo, warmLedMat);
    spineLedL.rotation.x = Math.PI / 2;
    spineLedL.position.set(-1.06, 5.242, CEIL_Z);
    const spineLedR = new THREE.Mesh(spineLedGeo, warmLedMat);
    spineLedR.rotation.x = Math.PI / 2;
    spineLedR.position.set(1.06, 5.242, CEIL_Z);
    officeShell.add(skySpine, spineAccentL, spineAccentR, spineLedL, spineLedR);

    // Vertical satin-stone coffer risers stepping cleanly from dropped soffits (4.92) to ceiling (5.28)
    const riserGeo = new THREE.PlaneGeometry(CEIL_LEN, 0.36);
    const riserL = new THREE.Mesh(riserGeo, ceilingTrimMat);
    riserL.rotation.y = Math.PI / 2;
    riserL.position.set(-4.15, 5.1, CEIL_Z);
    const riserR = new THREE.Mesh(riserGeo, ceilingTrimMat);
    riserR.rotation.y = -Math.PI / 2;
    riserR.position.set(4.15, 5.1, CEIL_Z);
    officeShell.add(riserL, riserR);

    // Dropped warm-alabaster perimeter soffit bulkheads with soft satin trim & glowing cove LED lines
    const soffitGeo = new THREE.BoxGeometry(2.15, 0.32, CEIL_LEN);
    const soffitL = new THREE.Mesh(soffitGeo, soffitMat);
    soffitL.position.set(-5.225, 4.76, CEIL_Z);
    const soffitR = new THREE.Mesh(soffitGeo, soffitMat);
    soffitR.position.set(5.225, 4.76, CEIL_Z);

    const revealGeo = new THREE.BoxGeometry(0.04, 0.035, CEIL_LEN);
    const revealL = new THREE.Mesh(revealGeo, ceilingTrimMat);
    revealL.position.set(-WALL_X + 0.02, 4.595, CEIL_Z);
    const revealR = new THREE.Mesh(revealGeo, ceilingTrimMat);
    revealR.position.set(WALL_X - 0.02, 4.595, CEIL_Z);

    const lipGeo = new THREE.BoxGeometry(0.05, 0.035, CEIL_LEN);
    const lipL = new THREE.Mesh(lipGeo, ceilingTrimMat);
    lipL.position.set(-4.16, 4.595, CEIL_Z);
    const lipR = new THREE.Mesh(lipGeo, ceilingTrimMat);
    lipR.position.set(4.16, 4.595, CEIL_Z);

    const coveVGeo = new THREE.PlaneGeometry(CEIL_LEN, 0.055);
    const coveVL = new THREE.Mesh(coveVGeo, coveLedMat);
    coveVL.rotation.y = Math.PI / 2;
    coveVL.position.set(-4.142, 4.66, CEIL_Z);
    const coveVR = new THREE.Mesh(coveVGeo, coveLedMat);
    coveVR.rotation.y = -Math.PI / 2;
    coveVR.position.set(4.142, 4.66, CEIL_Z);

    const coveHGeo = new THREE.PlaneGeometry(0.05, CEIL_LEN);
    const coveHL = new THREE.Mesh(coveHGeo, coveLedMat);
    coveHL.rotation.x = Math.PI / 2;
    coveHL.position.set(-4.1, 4.622, CEIL_Z);
    const coveHR = new THREE.Mesh(coveHGeo, coveLedMat);
    coveHR.rotation.x = Math.PI / 2;
    coveHR.position.set(4.1, 4.622, CEIL_Z);

    officeShell.add(
      soffitL,
      soffitR,
      revealL,
      revealR,
      lipL,
      lipR,
      coveVL,
      coveVR,
      coveHL,
      coveHR
    );

    // Batched InstancedMesh longitudinal satin-white linear acoustic fins (1 draw call)
    const dummy = new THREE.Object3D();
    const finOffsets = [1.62, 2.14, 2.66, 3.18, 3.7];
    const ceilingFinInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.048, 0.14, CEIL_LEN),
      ceilingFinMat,
      finOffsets.length * 2
    );
    ceilingFinInst.frustumCulled = false;
    finOffsets.forEach((fx, idx) => {
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(-fx, 5.06, CEIL_Z);
      dummy.updateMatrix();
      ceilingFinInst.setMatrixAt(idx * 2, dummy.matrix);
      dummy.position.set(fx, 5.06, CEIL_Z);
      dummy.updateMatrix();
      ceilingFinInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    ceilingFinInst.instanceMatrix.needsUpdate = true;
    officeShell.add(ceilingFinInst);

    // Batched InstancedMesh circular LED halo ring pendants (3 draw calls total instead of 27)
    const haloSegs = isLowEnd ? 28 : isMobile ? 36 : 56;
    const haloOuterInst = new THREE.InstancedMesh(
      new THREE.TorusGeometry(1.42, 0.04, isLowEnd ? 8 : 12, haloSegs),
      ceilingFinMat,
      HALO_ZS.length
    );
    const haloGlowInst = new THREE.InstancedMesh(
      new THREE.TorusGeometry(1.42, 0.022, isLowEnd ? 6 : 10, haloSegs),
      downlightMat,
      HALO_ZS.length
    );
    const haloAccentInst = new THREE.InstancedMesh(
      new THREE.TorusGeometry(1.47, 0.011, 6, haloSegs),
      brandPortalMat,
      HALO_ZS.length
    );
    haloOuterInst.frustumCulled = false;
    haloGlowInst.frustumCulled = false;
    haloAccentInst.frustumCulled = false;
    HALO_ZS.forEach((hz, idx) => {
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.position.set(0, 4.78, hz);
      dummy.updateMatrix();
      haloOuterInst.setMatrixAt(idx, dummy.matrix);
      haloAccentInst.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(0, 4.732, hz);
      dummy.updateMatrix();
      haloGlowInst.setMatrixAt(idx, dummy.matrix);
    });
    haloOuterInst.instanceMatrix.needsUpdate = true;
    haloGlowInst.instanceMatrix.needsUpdate = true;
    haloAccentInst.instanceMatrix.needsUpdate = true;
    officeShell.add(haloOuterInst, haloGlowInst, haloAccentInst);

    const wallLeft = new THREE.Mesh(new THREE.PlaneGeometry(150, 4.9), galleryWallMat);
    wallLeft.rotation.y = Math.PI / 2;
    wallLeft.position.set(-WALL_X, 2.45, -56);
    officeShell.add(wallLeft);

    const wallRight = new THREE.Mesh(new THREE.PlaneGeometry(150, 4.9), galleryWallMat);
    wallRight.rotation.y = -Math.PI / 2;
    wallRight.position.set(WALL_X, 2.45, -56);
    officeShell.add(wallRight);

    const baseboardGeo = new THREE.BoxGeometry(0.08, 0.16, 148);
    const baseL = new THREE.Mesh(baseboardGeo, darkFrameMat);
    baseL.position.set(-WALL_X + 0.04, 0.08, -56);
    const baseR = new THREE.Mesh(baseboardGeo, darkFrameMat);
    baseR.position.set(WALL_X - 0.04, 0.08, -56);
    officeShell.add(baseL, baseR);

    // Instanced recessed circular architectural downlights along both dropped soffits
    const spotZs = [];
    for (let z = 14.0; z >= -112.0; z -= 4.0) {
      if (Math.abs(z - 4.5) < 0.4) continue;
      spotZs.push(z);
    }
    const spotSegs = isMobile ? 12 : 16;
    const bezelInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.115, 0.13, 0.018, spotSegs),
      ceilingTrimMat,
      spotZs.length * 2
    );
    const lensInst = new THREE.InstancedMesh(
      new THREE.CircleGeometry(0.088, spotSegs),
      downlightMat,
      spotZs.length * 2
    );
    bezelInst.frustumCulled = false;
    lensInst.frustumCulled = false;
    spotZs.forEach((z, idx) => {
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(-5.225, 4.592, z);
      dummy.updateMatrix();
      bezelInst.setMatrixAt(idx * 2, dummy.matrix);
      dummy.position.set(5.225, 4.592, z);
      dummy.updateMatrix();
      bezelInst.setMatrixAt(idx * 2 + 1, dummy.matrix);

      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.position.set(-5.225, 4.577, z);
      dummy.updateMatrix();
      lensInst.setMatrixAt(idx * 2, dummy.matrix);
      dummy.position.set(5.225, 4.577, z);
      dummy.updateMatrix();
      lensInst.setMatrixAt(idx * 2 + 1, dummy.matrix);
    });
    bezelInst.instanceMatrix.needsUpdate = true;
    lensInst.instanceMatrix.needsUpdate = true;
    officeShell.add(bezelInst, lensInst);

    // Batched InstancedMesh UpScripts gradient threshold glow lines (1 draw call)
    const portalStripInst = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(8.1, 0.048),
      brandPortalMat,
      PORTAL_ZS.length
    );
    portalStripInst.frustumCulled = false;
    PORTAL_ZS.forEach((pz, idx) => {
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.position.set(0, 5.23, pz);
      dummy.updateMatrix();
      portalStripInst.setMatrixAt(idx, dummy.matrix);
    });
    portalStripInst.instanceMatrix.needsUpdate = true;
    officeShell.add(portalStripInst);

    // Hanging Overhead Room Signboards suspended via slim satin cables into the recessed ceiling
    const signBoardGeo = new THREE.BoxGeometry(3.7, 0.8, 0.08);
    const signRodGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.88, 6);
    const roomSigns = [];
    const addRoomSign = (zPos, roomNum, title, subtitle) => {
      const signGroup = new THREE.Group();
      const createTex = () =>
        createRoomSignTexture(roomNum, title, subtitle, maxAniso, isMobile, isLowEnd);
      const signTex = createTex();
      activeTextures.add(signTex);
      const faceMat = new THREE.MeshBasicMaterial({ map: signTex });
      const board = new THREE.Mesh(signBoardGeo, [
        brandGlossMat,
        brandGlossMat,
        whiteWallMat,
        brandGlossMat,
        faceMat,
        whiteWallMat,
      ]);
      signGroup.add(board);
      const rodL = new THREE.Mesh(signRodGeo, ceilingTrimMat);
      rodL.position.set(-1.32, 0.82, 0);
      const rodR = new THREE.Mesh(signRodGeo, ceilingTrimMat);
      rodR.position.set(1.32, 0.82, 0);
      signGroup.add(rodL, rodR);
      signGroup.position.set(0, 4.02, zPos);
      officeShell.add(signGroup);
      roomSigns.push({
        refresh: () => {
          const oldTex = faceMat.map;
          const freshTex = createTex();
          activeTextures.add(freshTex);
          faceMat.map = freshTex;
          faceMat.needsUpdate = true;
          if (oldTex) {
            activeTextures.delete(oldTex);
            disposeTexture(oldTex);
          }
        },
      });
    };

    // Place Lobby overhead sign clearly inside the doors (z = 1.4) so it isn't hidden by headerBar
    addRoomSign(1.4, 'Welcome to UpScripts', 'RECEPTION LOBBY', 'Click Any Wall Frame to Zoom In');
    addRoomSign(-11.0, 'Room 02 • Left & Right Walls', 'SERVICES STUDIO', '6 Core IT Engineering Services');
    addRoomSign(-36.0, 'Room 03 • Left & Right Walls', 'PORTFOLIO GALLERY', '6 Verified Client Case Studies');
    addRoomSign(-60.5, 'Room 04 • Left & Right Walls', 'INTERNSHIP LAB', '4 Practical Tracks • 3-Month Online Cohort');
    addRoomSign(-80.0, 'Room 05 • Left & Right Walls', 'EXECUTIVE BOARDROOM', 'About UpScripts & 3 Value Pillars');
    addRoomSign(-99.5, 'Room 06 • Left & Right Walls', 'CLIENT LOUNGE', 'Thrissur Contact Desk & Inquiry Form');

    // ===== REUSABLE ARCHITECTURAL PROP BUILDERS =====
    const createPlant = createOfficePlantFactory({
      maxAniso,
      isMobile,
      isLowEnd,
      activeTextures,
      brandGlossMat,
    });

    const benchUnitGeo = new THREE.BoxGeometry(1, 1, 1);
    const createBench = (x, z, rotY = 0, len = 2.2) => {
      const g = new THREE.Group();
      const cushion = new THREE.Mesh(benchUnitGeo, upholsteryMat);
      cushion.scale.set(len, 0.12, 0.62);
      cushion.position.y = 0.42;
      const base = new THREE.Mesh(benchUnitGeo, whiteWallMat);
      base.scale.set(len - 0.14, 0.34, 0.5);
      base.position.y = 0.17;
      const glow = new THREE.Mesh(benchUnitGeo, ledStripMat);
      glow.scale.set(len - 0.2, 0.035, 0.52);
      glow.position.y = 0.025;
      g.add(cushion, base, glow);
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      return g;
    };

    const chairSeatGeo = new THREE.BoxGeometry(0.46, 0.07, 0.44);
    const chairBackGeo = new THREE.BoxGeometry(0.44, 0.44, 0.06);
    const chairStemGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.44, 10);

    const createChair = (x, z, rotY = 0) => {
      const g = new THREE.Group();
      const seat = new THREE.Mesh(chairSeatGeo, upholsteryMat);
      seat.position.y = 0.46;
      const back = new THREE.Mesh(chairBackGeo, whiteWallMat);
      back.position.set(0, 0.7, -0.19);
      const stem = new THREE.Mesh(chairStemGeo, darkFrameMat);
      stem.position.y = 0.22;
      g.add(seat, back, stem);
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      return g;
    };

    const sofaBaseGeo = new THREE.BoxGeometry(2.1, 0.38, 0.82);
    const sofaBackGeo = new THREE.BoxGeometry(2.1, 0.5, 0.2);
    const sofaArmGeo = new THREE.BoxGeometry(0.18, 0.36, 0.82);
    const sofaAccentGeo = new THREE.BoxGeometry(1.9, 0.03, 0.03);

    const createSofa = (x, z, rotY = 0) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(sofaBaseGeo, upholsteryMat);
      base.position.y = 0.22;
      const back = new THREE.Mesh(sofaBackGeo, whiteWallMat);
      back.position.set(0, 0.56, -0.31);
      const armL = new THREE.Mesh(sofaArmGeo, whiteWallMat);
      armL.position.set(-0.96, 0.4, 0);
      const armR = new THREE.Mesh(sofaArmGeo, whiteWallMat);
      armR.position.set(0.96, 0.4, 0);
      const accent = new THREE.Mesh(sofaAccentGeo, brandGlossMat);
      accent.position.set(0, 0.05, 0.41);
      g.add(base, back, armL, armR, accent);
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      return g;
    };

    // ===== MOUNT ALL 18 INTERACTIVE 3D WALL PHOTO FRAMES =====
    const artW = 4.3;
    const artH = 2.82;
    // Merge outer frame bezel + both lamp arms + lamp bar into 1 shared geometry (72 -> 18 draw calls)
    const outerPart = new THREE.BoxGeometry(artW + 0.34, artH + 0.34, 0.14);
    outerPart.translate(0, 0, -0.05);
    const armLPart = new THREE.BoxGeometry(0.04, 0.04, 0.36);
    armLPart.translate(-0.65, artH / 2 + 0.3, 0.14);
    const armRPart = new THREE.BoxGeometry(0.04, 0.04, 0.36);
    armRPart.translate(0.65, artH / 2 + 0.3, 0.14);
    const lampBarPart = new THREE.BoxGeometry(1.7, 0.07, 0.1);
    lampBarPart.translate(0, artH / 2 + 0.3, 0.32);
    const frameHardwareGeo = mergeIndexedGeometries([outerPart, armLPart, armRPart, lampBarPart]);

    const filletBoxGeo = new THREE.BoxGeometry(artW + 0.16, artH + 0.16, 0.08);
    const matBoxGeo = new THREE.BoxGeometry(artW + 0.1, artH + 0.1, 0.06);
    const artPlaneGeo = new THREE.PlaneGeometry(artW, artH);
    const washPlaneGeo = new THREE.PlaneGeometry(artW + 0.8, artH + 1.0);
    const bulbGeo = new THREE.BoxGeometry(1.52, 0.03, 0.05);

    const clickableMeshes = [];
    const frameRegistry = [];
    const frameById = new Map();
    const hydrationQueue = [];
    const signRefreshQueue = [];

    const hydrateFrame = (entry, highRes = false) => {
      if (isDisposed || !entry) return;
      const oldTex = entry.artMat.map;
      const newTex = createWallFrameTexture(
        entry.frame,
        maxAniso,
        isMobile,
        highRes,
        isLowEnd
      );
      activeTextures.add(newTex);
      entry.artMat.map = newTex;
      entry.artMat.color.setHex(0xffffff);
      entry.artMat.needsUpdate = true;
      entry.hydrated = true;
      entry.isHighRes = highRes;
      entry.queued = false;
      if (oldTex) {
        activeTextures.delete(oldTex);
        disposeTexture(oldTex);
      }
    };

    const enqueueHydration = (entry) => {
      if (!entry || entry.queued) return;
      entry.queued = true;
      hydrationQueue.push(entry);
    };

    OFFICE_WALL_FRAMES.forEach((frame, idx) => {
      const isLeft = frame.side === 'left';
      const frameGroup = new THREE.Group();

      frameGroup.add(new THREE.Mesh(frameHardwareGeo, darkFrameMat));

      const filletMat = new THREE.MeshBasicMaterial({ color: 0xc52323 });
      const filletBox = new THREE.Mesh(filletBoxGeo, filletMat);
      filletBox.position.z = 0.01;
      frameGroup.add(filletBox);

      const matBox = new THREE.Mesh(matBoxGeo, crispMatBoardMat);
      matBox.position.z = 0.035;
      frameGroup.add(matBox);

      const artMat = new THREE.MeshBasicMaterial({
        color: frame.theme === 'brand' ? 0xd12626 : 0xffffff,
      });
      const artMesh = new THREE.Mesh(artPlaneGeo, artMat);
      artMesh.position.z = 0.072;
      artMesh.userData = { frame };
      frameGroup.add(artMesh);
      clickableMeshes.push(artMesh);

      // Soft downward gallery spotlight glow halo behind/around frame on the wall
      const washMat = new THREE.MeshBasicMaterial({
        map: lightWashTex,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      });
      const washMesh = new THREE.Mesh(washPlaneGeo, washMat);
      washMesh.position.set(0, 0.18, -0.065);
      frameGroup.add(washMesh);

      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4cf });
      const bulbStrip = new THREE.Mesh(bulbGeo, bulbMat);
      bulbStrip.position.set(0, artH / 2 + 0.26, 0.32);
      frameGroup.add(bulbStrip);

      frameGroup.position.set(isLeft ? -WALL_X + 0.08 : WALL_X - 0.08, FRAME_Y, frame.z);
      frameGroup.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
      scene.add(frameGroup);

      const entry = {
        frame,
        frameGroup,
        artMat,
        filletMat,
        bulbMat,
        washMat,
        hydrated: false,
        queued: false,
        isHighRes: false,
        wasActive: false,
        baseX: frameGroup.position.x,
      };
      frameRegistry.push(entry);
      frameById.set(frame.id, entry);

      // Hydrate only nearest 4 frames synchronously for instant mobile startup; stagger the rest
      if (idx < 4) {
        hydrateFrame(entry, false);
      } else {
        enqueueHydration(entry);
      }
    });

    // Helper: swap a frame's texture cleanly with LRU VRAM cap so repeated zooms never bloat mobile memory
    const MAX_HD_FRAMES = isMobile ? 1 : 3;
    const hdLruIds = [];

    const setFrameResolution = (entry, highRes) => {
      if (isDisposed || !entry) return;
      if (entry.hydrated && entry.isHighRes === highRes) return;
      hydrateFrame(entry, highRes);
    };

    const promoteFrameToHd = (frameId) => {
      const entry = frameById.get(frameId);
      if (!entry) return;
      setFrameResolution(entry, true);
      const existingIdx = hdLruIds.indexOf(frameId);
      if (existingIdx >= 0) hdLruIds.splice(existingIdx, 1);
      hdLruIds.push(frameId);
      while (hdLruIds.length > MAX_HD_FRAMES) {
        const evictId = hdLruIds.shift();
        if (evictId !== frameId) {
          setFrameResolution(frameById.get(evictId), false);
        }
      }
    };

    // Stagger font-ready redraws (1-2/frame) so Google Fonts never cause a startup hitch
    if (document.fonts && document.fonts.status !== 'loaded') {
      document.fonts.ready.then(() => {
        if (isDisposed) return;
        frameRegistry.forEach((entry) => {
          if (entry.hydrated) enqueueHydration(entry);
        });
        roomSigns.forEach((s) => signRefreshQueue.push(s));
      });
    }

    // ===== ROOM-BY-ROOM ARCHITECTURAL FURNISHINGS =====
    // Entrance Sliding Glass Doors (z = 4.5m; clean white header wall with 3D backlit channel letters)
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(WALL_X * 2, 1.72, 0.2), whiteWallMat);
    headerBar.position.set(0, 4.56, 4.5);
    scene.add(headerBar);

    const doorSignGeo = new THREE.PlaneGeometry(5.9, 0.98);
    const { haloTex: initDoorHalo, faceTex: initDoorFace } = createEntranceDoorSignTextures(
      maxAniso,
      isMobile,
      isLowEnd
    );
    activeTextures.add(initDoorHalo);
    activeTextures.add(initDoorFace);

    const doorSignHaloMat = new THREE.MeshBasicMaterial({
      map: initDoorHalo,
      transparent: true,
      depthWrite: false,
    });
    const doorSignFaceMat = new THREE.MeshBasicMaterial({
      map: initDoorFace,
      transparent: true,
      depthWrite: false,
    });

    const doorSignHaloMesh = new THREE.Mesh(doorSignGeo, doorSignHaloMat);
    doorSignHaloMesh.position.set(0, 4.18, 4.616);
    doorSignHaloMesh.renderOrder = 1;

    const doorSignFaceMesh = new THREE.Mesh(doorSignGeo, doorSignFaceMat);
    doorSignFaceMesh.position.set(0, 4.18, 4.644);
    doorSignFaceMesh.renderOrder = 2;

    scene.add(doorSignHaloMesh, doorSignFaceMesh);
    roomSigns.push({
      refresh: () => {
        const oldHalo = doorSignHaloMat.map;
        const oldFace = doorSignFaceMat.map;
        const { haloTex, faceTex } = createEntranceDoorSignTextures(
          maxAniso,
          isMobile,
          isLowEnd
        );
        activeTextures.add(haloTex);
        activeTextures.add(faceTex);
        doorSignHaloMat.map = haloTex;
        doorSignFaceMat.map = faceTex;
        doorSignHaloMat.needsUpdate = true;
        doorSignFaceMat.needsUpdate = true;
        if (oldHalo) {
          activeTextures.delete(oldHalo);
          disposeTexture(oldHalo);
        }
        if (oldFace) {
          activeTextures.delete(oldFace);
          disposeTexture(oldFace);
        }
      },
    });

    const sideGlassGeo = new THREE.BoxGeometry(3.8, 3.7, 0.08);
    const sideGlassL = new THREE.Mesh(sideGlassGeo, glassMat);
    sideGlassL.position.set(-4.4, 1.85, 4.5);
    const sideGlassR = new THREE.Mesh(sideGlassGeo, glassMat);
    sideGlassR.position.set(4.4, 1.85, 4.5);
    scene.add(sideGlassL, sideGlassR);

    const doorGeo = new THREE.BoxGeometry(2.5, 3.65, 0.09);
    const doorLeft = new THREE.Group();
    doorLeft.add(new THREE.Mesh(doorGeo, glassMat));
    const doorLeftEdge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.65, 0.14), darkFrameMat);
    doorLeftEdge.position.x = 1.22;
    const handleL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.85, 12),
      brandGlossMat
    );
    handleL.position.set(1.02, 0, 0.09);
    doorLeft.add(doorLeftEdge, handleL);
    doorLeft.position.set(-1.26, 1.825, 4.5);
    scene.add(doorLeft);

    const doorRight = new THREE.Group();
    doorRight.add(new THREE.Mesh(doorGeo, glassMat));
    const doorRightEdge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.65, 0.14), darkFrameMat);
    doorRightEdge.position.x = -1.22;
    const handleR = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.85, 12),
      brandGlossMat
    );
    handleR.position.set(-1.02, 0, 0.09);
    doorRight.add(doorRightEdge, handleR);
    doorRight.position.set(1.26, 1.825, 4.5);
    scene.add(doorRight);

    // Room 01: Reception Lobby Pedestal, Single-Plane Transparent Rotating Logo & Benches
    const lobbyPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.95, 32),
      whiteWallMat
    );
    lobbyPedestal.position.set(0, 0.475, -6.2);
    const lobbyPedestalRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.03, 12, 48),
      brandGlossMat
    );
    lobbyPedestalRim.rotation.x = Math.PI / 2;
    lobbyPedestalRim.position.set(0, 0.96, -6.2);

    const lobbyLogoFloater = new THREE.Group();
    const logoF = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.16), logoMat);
    const logoHalo = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.035, 14, 64),
      brandGlossMat
    );
    lobbyLogoFloater.add(logoF, logoHalo);
    lobbyLogoFloater.position.set(0, 2.28, -6.2);
    // Centered circular floor reflection glow pool under the lobby logo pedestal
    const pedestalGlowMat = new THREE.MeshBasicMaterial({
      map: pedestalGlowTex,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const pedestalGlow = new THREE.Mesh(new THREE.CircleGeometry(2.3, 36), pedestalGlowMat);
    pedestalGlow.rotation.x = -Math.PI / 2;
    pedestalGlow.position.set(0, 0.012, -6.2);

    // Single InstancedMesh for all floating ambient dust motes (1 draw call instead of 54)
    const moteCount = prefersReducedMotion ? 0 : isLowEnd ? 16 : isMobile ? 26 : 48;
    const motes = [];
    let moteInst = null;
    if (moteCount > 0) {
      const moteMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.5,
      });
      moteInst = new THREE.InstancedMesh(
        new THREE.OctahedronGeometry(0.026, 0),
        moteMat,
        moteCount
      );
      moteInst.frustumCulled = false;
      const moteWarm = new THREE.Color(0xffd5bd);
      const moteCoral = new THREE.Color(0xf96525);
      for (let i = 0; i < moteCount; i++) {
        const mx = (Math.random() - 0.5) * 9.5;
        const baseY = 1.0 + Math.random() * 3.25;
        const mz = 4 - Math.random() * 116;
        motes.push({
          x: mx,
          baseY,
          z: mz,
          phase: Math.random() * 6.28,
          speed: 0.35 + Math.random() * 0.5,
        });
        dummy.position.set(mx, baseY, mz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        moteInst.setMatrixAt(i, dummy.matrix);
        moteInst.setColorAt(i, i % 3 === 0 ? moteCoral : moteWarm);
      }
      moteInst.instanceMatrix.needsUpdate = true;
      if (moteInst.instanceColor) moteInst.instanceColor.needsUpdate = true;
      scene.add(moteInst);
    }

    scene.add(
      lobbyPedestal,
      lobbyPedestalRim,
      lobbyLogoFloater,
      pedestalGlow,
      createBench(-5.45, 1.9, Math.PI / 2, 1.9),
      createBench(5.45, 1.9, -Math.PI / 2, 1.9)
    );

    // Room 03: Portfolio Gallery — Sleek Low Museum Viewing Benches
    scene.add(
      createBench(0, -44.75, Math.PI / 2, 2.4),
      createBench(0, -51.25, Math.PI / 2, 2.4)
    );

    // Room 04: Internship Lab — Rotating Holographic Rings
    const internCenter = new THREE.Group();
    internCenter.position.set(0, 2.75, -66.5);
    const internRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.032, 12, 64),
      brandGlossMat
    );
    internRing1.rotation.x = Math.PI / 2.2;
    const internRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.02, 12, 64),
      whiteWallMat
    );
    internRing2.rotation.set(Math.PI / 2.5, 0.5, 0);
    internCenter.add(internRing1, internRing2);
    scene.add(internCenter);

    // Room 05: Executive Boardroom — Table, 6 Chairs, Glass Partition Fins & 3 Pillar Rings
    const confTable = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 5.0), whiteWallMat);
    confTable.position.set(0, 0.78, -85.5);
    const confTrim = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.035, 5.04), brandGlossMat);
    confTrim.position.set(0, 0.73, -85.5);
    const confLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 0.3), darkFrameMat);
    confLeg1.position.set(0, 0.36, -83.8);
    const confLeg2 = confLeg1.clone();
    confLeg2.position.z = -87.2;
    scene.add(confTable, confTrim, confLeg1, confLeg2);

    [-84.0, -85.5, -87.0].forEach((cz) => {
      scene.add(createChair(-1.45, cz, Math.PI / 2), createChair(1.45, cz, -Math.PI / 2));
    });

    const finGeo = new THREE.BoxGeometry(1.4, 3.8, 0.07);
    const finL = new THREE.Mesh(finGeo, glassMat);
    finL.position.set(-5.55, 1.9, -81.0);
    const finR = new THREE.Mesh(finGeo, glassMat);
    finR.position.set(5.55, 1.9, -81.0);
    scene.add(finL, finR);

    const boardroomRings = [0, 1, 2].map((idx) => {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(0.72 + idx * 0.2, 0.025, 12, 56),
        idx === 1 ? whiteWallMat : brandGlossMat
      );
      r.position.set(0, 2.38, -85.5);
      r.rotation.set(idx * 0.8 + 0.3, idx * 1.1, idx * 0.4);
      scene.add(r);
      return r;
    });

    // Room 06: Client Consultation Lounge — Sofas, Back Wall Crest & Signal Beacon
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2 + 0.4, 5.45), galleryWallMat);
    backWall.position.set(0, 2.725, -115);
    const backFrameOuter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 0.14), darkFrameMat);
    backFrameOuter.position.set(0, 2.45, -114.85);
    const backFrameFillet = new THREE.Mesh(new THREE.BoxGeometry(5.36, 2.96, 0.16), brandGlossMat);
    backFrameFillet.position.set(0, 2.45, -114.82);
    const backFrameMat = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 0.18), crispMatBoardMat);
    backFrameMat.position.set(0, 2.45, -114.79);
    const backLogo = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.18), logoMat);
    backLogo.position.set(0, 2.45, -114.68);
    scene.add(
      backWall,
      backFrameOuter,
      backFrameFillet,
      backFrameMat,
      backLogo,
      createSofa(-4.2, -109.6, Math.PI / 2.4),
      createSofa(4.2, -109.6, -Math.PI / 2.4)
    );

    const signalPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.8, 0.55, 32),
      whiteWallMat
    );
    signalPedestal.position.set(0, 0.275, -109.2);
    const contactGlobe = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.58, 2),
      whiteWallMat
    );
    contactGlobe.position.set(0, 1.38, -109.2);
    const contactWireSourceGeo = new THREE.IcosahedronGeometry(0.65, 2);
    const contactWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(contactWireSourceGeo),
      new THREE.LineBasicMaterial({ color: 0xf96525, transparent: true, opacity: 0.55 })
    );
    contactWireSourceGeo.dispose();
    contactWire.position.copy(contactGlobe.position);
    scene.add(signalPedestal, contactGlobe, contactWire);

    const signalPulses = [0, 1, 2].map((idx) => {
      const pulse = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.02, 10, 56),
        new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0xe32e2c : 0xf96525,
          transparent: true,
          opacity: 0.55,
        })
      );
      pulse.rotation.x = Math.PI / 2;
      pulse.position.set(0, 0.58, -109.2);
      scene.add(pulse);
      return { mesh: pulse, phase: idx * 0.33 };
    });

    // Curated, diverse realistic indoor plants across all 6 rooms (kept clear of walls & frames)
    const plantPlacements = [
      // Room 01: Reception Lobby
      [-4.75, 3.6, 'fiddle', 'terracottaStand', { scale: 1.0, rotY: 0.4, seed: 101 }],
      [4.75, 3.6, 'bird', 'fluted', { scale: 0.92, rotY: 2.35, seed: 102 }],
      // Room 02: Services Studio
      [-4.9, -10.2, 'monstera', 'fluted', { scale: 1.04, rotY: 1.15, seed: 201 }],
      [4.9, -10.2, 'snake', 'tallSlate', { scale: 1.06, rotY: 0.7, seed: 202 }],
      // Room 03: Portfolio Gallery
      [-4.8, -35.2, 'palm', 'bowl', { scale: 1.0, rotY: 0.55, seed: 301 }],
      [4.9, -35.2, 'rubber', 'terracottaStand', { scale: 1.02, rotY: 2.9, seed: 302 }],
      // Room 04: Internship Lab
      [-4.9, -59.5, 'snake', 'bowl', { scale: 0.96, rotY: 1.85, seed: 401 }],
      [4.9, -59.5, 'monstera', 'tallSlate', { scale: 0.98, rotY: 4.1, seed: 402 }],
      // Room 05: Executive Boardroom
      [-4.9, -79.2, 'rubber', 'fluted', { scale: 1.08, rotY: 0.95, seed: 501 }],
      [4.9, -79.2, 'fiddle', 'bowl', { scale: 0.96, rotY: 3.45, seed: 502 }],
      // Room 06: Client Lounge
      [-4.85, -98.8, 'bird', 'tallSlate', { scale: 0.96, rotY: 1.4, seed: 601 }],
      [4.8, -98.8, 'palm', 'terracottaStand', { scale: 1.04, rotY: 3.85, seed: 602 }],
    ];
    const animatedPlants = plantPlacements.map(([px, pz, species, planter, opts]) => {
      const plant = createPlant(px, pz, species, planter, opts);
      scene.add(plant.group);
      return plant;
    });

    // ===== INTERACTIVE CONTROLS: WHEEL + SWIPE + UV HOTSPOT RAYCAST =====
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    let activePointerId = null;
    let pointerDragged = false;
    let touchAxis = null;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let pitch = 0;
    let hoveredFrameId = null;

    const keys = { w: false, s: false, a: false, d: false };
    const MIN_Z = CORRIDOR_MIN_Z;
    const MAX_Z = CORRIDOR_MAX_Z;
    const MAX_YAW = Math.PI * 0.62;
    const clampYaw = (y) => Math.max(-MAX_YAW, Math.min(MAX_YAW, y));

    const cancelTourIfActive = () => {
      if (stateRef.current.tourActive) {
        callbacksRef.current.onStopTour?.();
      }
    };

    const domEl = renderer.domElement;

    let domRect = domEl.getBoundingClientRect();
    let lastHoverCheck = 0;

    const updateRayHover = (clientX, clientY) => {
      if (stateRef.current.modalOpen) return;
      const now = performance.now();
      if (now - lastHoverCheck < 33) return; // Cap hover raycast at ~30Hz on high-polling mice
      lastHoverCheck = now;
      if (domRect.width === 0 || domRect.height === 0) return;
      pointerNDC.x = ((clientX - domRect.left) / domRect.width) * 2 - 1;
      pointerNDC.y = -((clientY - domRect.top) / domRect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);

      if (hits.length > 0) {
        const hit = hits[0];
        const hitFrame = hit.object.userData.frame;
        const isZoomedHere = stateRef.current.zoomedFrame?.id === hitFrame.id;

        if (isZoomedHere) {
          domEl.style.cursor = isUvInCtaBar(hit.uv) ? 'pointer' : 'zoom-out';
        } else {
          domEl.style.cursor = 'zoom-in';
        }

        if (hitFrame.id !== hoveredFrameId) {
          hoveredFrameId = hitFrame.id;
          callbacksRef.current.onHoverFrame?.(hitFrame);
        }
      } else {
        domEl.style.cursor = stateRef.current.zoomedFrame ? 'zoom-out' : 'grab';
        if (hoveredFrameId !== null) {
          hoveredFrameId = null;
          callbacksRef.current.onHoverFrame?.(null);
        }
      }
    };

    const onPointerDown = (e) => {
      if (stateRef.current.modalOpen) return;
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      pointerDragged = false;
      touchAxis = null;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      if (!stateRef.current.zoomedFrame) {
        domEl.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e) => {
      if (stateRef.current.modalOpen) return;

      if (activePointerId !== null && e.pointerId === activePointerId) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        const totalDx = e.clientX - downX;
        const totalDy = e.clientY - downY;
        const dist = Math.hypot(totalDx, totalDy);
        const dragThreshold = e.pointerType === 'touch' ? 12 : 6;

        if (dist > dragThreshold) {
          pointerDragged = true;
          cancelTourIfActive();
        }

        if (!stateRef.current.zoomedFrame) {
          if (e.pointerType === 'touch') {
            if (!touchAxis && dist > 10) {
              touchAxis = Math.abs(totalDy) > Math.abs(totalDx) ? 'y' : 'x';
            }
            if (touchAxis === 'y') {
              targetZRef.current = Math.max(
                MIN_Z,
                Math.min(MAX_Z, targetZRef.current + dy * 0.055)
              );
            } else if (touchAxis === 'x') {
              targetYawRef.current = clampYaw(targetYawRef.current + dx * 0.0065);
            }
          } else {
            targetYawRef.current = clampYaw(targetYawRef.current + dx * 0.0052);
            pitch = Math.max(-0.38, Math.min(0.38, pitch + dy * 0.003));
          }
        }

        lastX = e.clientX;
        lastY = e.clientY;
      } else if (e.pointerType !== 'touch') {
        updateRayHover(e.clientX, e.clientY);
      }
    };

    const onPointerUp = (e) => {
      if (activePointerId === null || e.pointerId !== activePointerId) return;
      activePointerId = null;
      touchAxis = null;

      let nextZoomId = stateRef.current.zoomedFrame?.id || null;
      let overCta = false;

      if (!stateRef.current.modalOpen) {
        // Horizontal swipe left/right while zoomed in advances to Next/Prev panel cleanly on mobile!
        const totalDx = e.clientX - downX;
        const totalDy = e.clientY - downY;
        if (
          pointerDragged &&
          stateRef.current.zoomedFrame &&
          Math.abs(totalDx) > 56 &&
          Math.abs(totalDx) > Math.abs(totalDy) * 1.4
        ) {
          callbacksRef.current.onStepZoomFrame?.(totalDx < 0 ? 1 : -1);
          overCta = false;
        } else if (!pointerDragged) {
          cancelTourIfActive();
          const rect = domEl.getBoundingClientRect();
          pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerNDC, camera);
          const hits = raycaster.intersectObjects(clickableMeshes, false);

          if (hits.length > 0) {
            const hit = hits[0];
            const clickedFrame = hit.object.userData.frame;
            if (stateRef.current.zoomedFrame?.id === clickedFrame.id) {
              if (isUvInCtaBar(hit.uv)) {
                overCta = true;
                callbacksRef.current.onTriggerFrameAction?.(clickedFrame);
              } else {
                nextZoomId = null;
                callbacksRef.current.onZoomFrame?.(null);
              }
            } else {
              nextZoomId = clickedFrame.id;
              overCta = isUvInCtaBar(hit.uv);
              targetZRef.current = clickedFrame.z;
              callbacksRef.current.onZoomFrame?.(clickedFrame);
            }
          } else if (stateRef.current.zoomedFrame) {
            nextZoomId = null;
            callbacksRef.current.onZoomFrame?.(null);
          }
        }
      }

      domEl.style.cursor = overCta
        ? 'pointer'
        : nextZoomId
        ? 'zoom-out'
        : hoveredFrameId
        ? 'zoom-in'
        : 'grab';
    };

    const onPointerCancel = (e) => {
      if (activePointerId === e.pointerId) {
        activePointerId = null;
        touchAxis = null;
        pointerDragged = false;
        domEl.style.cursor = 'grab';
      }
    };

    const onWheel = (e) => {
      if (stateRef.current.modalOpen) return;
      e.preventDefault();
      cancelTourIfActive();
      if (stateRef.current.zoomedFrame) {
        if (Math.abs(e.deltaY) > 10) {
          callbacksRef.current.onZoomFrame?.(null);
        }
        return;
      }
      targetZRef.current = Math.max(
        MIN_Z,
        Math.min(MAX_Z, targetZRef.current - e.deltaY * 0.018)
      );
      if (Math.abs(e.deltaY) > 12) {
        targetYawRef.current *= 0.88;
      }
    };

    const resetKeys = () => {
      keys.w = keys.s = keys.a = keys.d = false;
      activePointerId = null;
      touchAxis = null;
      pointerDragged = false;
    };

    const onKeyDown = (e) => {
      if (stateRef.current.modalOpen) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape' && stateRef.current.zoomedFrame) {
        callbacksRef.current.onZoomFrame?.(null);
        return;
      }
      if (stateRef.current.zoomedFrame) return;
      const k = e.key.toLowerCase();
      if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        cancelTourIfActive();
      }
      if (k === 'w' || k === 'arrowup') keys.w = true;
      if (k === 's' || k === 'arrowdown') keys.s = true;
      if (k === 'a' || k === 'arrowleft') keys.a = true;
      if (k === 'd' || k === 'arrowright') keys.d = true;
    };

    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') keys.w = false;
      if (k === 's' || k === 'arrowdown') keys.s = false;
      if (k === 'a' || k === 'arrowleft') keys.a = false;
      if (k === 'd' || k === 'arrowright') keys.d = false;
    };

    const onContextLost = (e) => {
      e.preventDefault();
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      setWebglError(true);
    };

    const onContextRestored = () => {
      setWebglError(false);
      if (!isDisposed && !isTabHidden && animId === null) {
        prevElapsed = clock.getElapsedTime();
        animId = requestAnimationFrame(animate);
      }
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    domEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetKeys);
    domEl.addEventListener('webglcontextlost', onContextLost);
    domEl.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === 0 || h === 0) return;
      isMobile = w < 768;
      walkDprCap = isLowEnd ? 1.15 : isMobile ? Math.min(walkDprCap, 1.35) : 2;
      camera.fov = isMobile ? (w / h < 0.6 ? 78 : 70) : 60;
      camera.aspect = w / h;
      camera.far = isLowEnd ? 78 : isMobile ? 95 : 145;
      camera.updateProjectionMatrix();
      currentDpr = getTargetDpr(Boolean(stateRef.current.zoomedFrame));
      renderer.setPixelRatio(currentDpr);
      renderer.setSize(w, h);
      domRect = domEl.getBoundingClientRect();
    };
    window.addEventListener('resize', onResize);

    let isTabHidden = document.visibilityState === 'hidden';
    const onVisibilityChange = () => {
      isTabHidden = document.visibilityState === 'hidden';
      if (isTabHidden) {
        if (animId !== null) {
          cancelAnimationFrame(animId);
          animId = null;
        }
      } else if (!isDisposed && animId === null) {
        prevElapsed = clock.getElapsedTime();
        animId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // ===== 60FPS WALKTHROUGH LOOP =====
    const clock = new THREE.Clock();
    let animId = null;
    let prevElapsed = 0;
    let lastModalRender = 0;
    let fpsAccum = 0;
    let fpsFrames = 0;
    let currentYaw = 0;
    let nightMix = 0;
    let lastReportTime = 0;
    let lastReportedProgress = -1;
    let lastReportedRoomIdx = -1;
    let lastZoomedId = null;
    let wasTourActive = false;
    let tourStepIdx = 0;
    let tourStepElapsed = 0;
    let wasDoorOpen = false;
    let didSignalReady = false;
    const lookVec = new THREE.Vector3(0, 1.94, 2.6);
    const targetLookVec = new THREE.Vector3();

    const animate = () => {
      if (isDisposed || isTabHidden) {
        animId = null;
        return;
      }
      animId = requestAnimationFrame(animate);

      const {
        zoomedFrame: zFrame,
        modalOpen: isModal,
        lightingMode: lightMode,
        tourActive: isTour,
        contactPulseSignal: pulseSig,
      } = stateRef.current;

      // Throttle background WebGL canvas to ~15fps while a modal is open on mobile (keeps typing/keyboard snappy)
      const nowMs = performance.now();
      if ((isMobile || isLowEnd) && isModal && nowMs - lastModalRender < 66) {
        return;
      }
      lastModalRender = nowMs;

      const t = clock.getElapsedTime();
      const dt = Math.min(0.05, Math.max(0.001, t - prevElapsed));
      prevElapsed = t;

      // Automatic one-step mobile DPR drop if sustained FPS falls below 34 during normal walking
      if (isMobile && walkDprCap > 1.0 && !isModal && !zFrame && !isTour) {
        fpsAccum += dt;
        fpsFrames++;
        if (fpsAccum >= 2.2) {
          if (fpsFrames / fpsAccum < 34) {
            walkDprCap = 1.0;
            const lowered = getTargetDpr(false);
            if (lowered !== currentDpr) {
              currentDpr = lowered;
              renderer.setPixelRatio(currentDpr);
            }
          }
          fpsAccum = 0;
          fpsFrames = 0;
        }
      }

      if (isModal || zFrame) {
        keys.w = keys.s = keys.a = keys.d = false;
      }

      // 0. Staggered background hydration of distant wall frames & font-ready refreshes (zero frame hitch)
      if (!isModal && didSignalReady && (hydrationQueue.length > 0 || signRefreshQueue.length > 0)) {
        const budget = isMobile ? 1 : 2;
        const camZNow = camera.position.z;
        for (let b = 0; b < budget && hydrationQueue.length > 0; b++) {
          let bestIdx = 0;
          let bestDist = Infinity;
          for (let q = 0; q < hydrationQueue.length; q++) {
            const d = Math.abs(hydrationQueue[q].frame.z - camZNow);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = q;
            }
          }
          const nextEntry = hydrationQueue.splice(bestIdx, 1)[0];
          if (!nextEntry.queued) continue;
          hydrateFrame(nextEntry, nextEntry.isHighRes);
        }
        if (signRefreshQueue.length > 0 && (!isMobile || hydrationQueue.length === 0)) {
          const s = signRefreshQueue.shift();
          s.refresh();
        }
      }

      // 1. Smooth Daylight <-> Evening Gallery lighting transition (snaps cleanly to exact target)
      const targetNight = lightMode === 'evening' ? 1 : 0;
      const nightChanged = nightMix !== targetNight;
      if (nightChanged) {
        const diff = targetNight - nightMix;
        nightMix =
          Math.abs(diff) <= 0.003
            ? targetNight
            : nightMix + diff * (1 - Math.exp(-5.0 * dt));
        scene.background.lerpColors(dayBg, nightBg, nightMix);
        scene.fog.color.copy(scene.background);
        scene.fog.density = baseFogDensity + nightMix * 0.004;
        galleryWallMat.color.lerpColors(dayWall, nightWall, nightMix);
        whiteWallMat.color.lerpColors(dayWhite, nightWhite, nightMix);
        floorMat.color.lerpColors(dayFloorTint, nightFloorTint, nightMix);
        hemiLight.intensity = 1.5 - nightMix * 1.02;
        hemiLight.groundColor.lerpColors(dayHemiGround, nightHemiGround, nightMix);
        sunLight.intensity = 1.45 - nightMix * 1.15;
        playerLight.intensity = 18 - nightMix * 10;
        playerWarmAccent.intensity = 11 + nightMix * 16;
        warmLedMat.color.setHex(nightMix > 0.5 ? 0xffd5bd : 0xffffff);
        skylightMat.color.lerpColors(daySkylight, nightSkylight, nightMix);
        ceilingPlenumMat.color.lerpColors(dayPlenum, nightPlenum, nightMix);
        soffitMat.color.lerpColors(daySoffit, nightSoffit, nightMix);
        ceilingFinMat.color.lerpColors(dayCeilingFin, nightCeilingFin, nightMix);
        ceilingTrimMat.color.lerpColors(dayCeilingTrim, nightCeilingTrim, nightMix);
        coveLedMat.color.lerpColors(dayCoveLed, nightCoveLed, nightMix);
        downlightMat.color.lerpColors(dayDownlight, nightDownlight, nightMix);
        pedestalGlowMat.opacity = 0.28 + nightMix * 0.42;
      }

      // 2. Dynamic Ultra-HD texture upgrade with LRU VRAM cap when zooming into a wall panel
      const zoomedId = zFrame ? zFrame.id : null;
      if (zoomedId !== lastZoomedId) {
        lastZoomedId = zoomedId;
        const desiredDpr = getTargetDpr(Boolean(zoomedId));
        if (desiredDpr !== currentDpr) {
          currentDpr = desiredDpr;
          renderer.setPixelRatio(currentDpr);
        }
        if (zoomedId) {
          promoteFrameToHd(zoomedId);
        } else if (isMobile) {
          // On mobile, immediately revert HD texture on exit to keep GPU VRAM minimal
          while (hdLruIds.length > 0) {
            setFrameResolution(frameById.get(hdLruIds.shift()), false);
          }
        }
      }

      // 3. Auto-Guided Office Tour progression
      if (isTour && !zFrame && !isModal) {
        if (!wasTourActive) {
          wasTourActive = true;
          // Start from nearest waypoint ahead so tour feels smart even mid-corridor
          const aheadIdx = TOUR_WAYPOINTS.findIndex((wp) => wp.z <= camera.position.z + 1.5);
          tourStepIdx = aheadIdx >= 0 && camera.position.z > -98 ? aheadIdx : 0;
          tourStepElapsed = 0;
        }
        const wp = TOUR_WAYPOINTS[tourStepIdx];
        targetZRef.current = wp.z;
        targetYawRef.current = wp.yaw;
        pitch *= Math.exp(-5.0 * dt);
        tourStepElapsed += dt;
        if (tourStepElapsed >= wp.duration) {
          tourStepElapsed = 0;
          tourStepIdx++;
          if (tourStepIdx >= TOUR_WAYPOINTS.length) {
            wasTourActive = false;
            callbacksRef.current.onStopTour?.();
          }
        }
      } else {
        wasTourActive = false;
      }

      // 4. Frame-rate-independent keyboard & hold-to-walk movement (consistent across 30/60/120Hz)
      const frameScale = dt * 60;
      if (!zFrame && !isModal && !isTour) {
        if (keys.w) targetZRef.current = Math.max(MIN_Z, targetZRef.current - 0.16 * frameScale);
        if (keys.s) targetZRef.current = Math.min(MAX_Z, targetZRef.current + 0.16 * frameScale);
        if (keys.a) targetYawRef.current = clampYaw(targetYawRef.current + 0.032 * frameScale);
        if (keys.d) targetYawRef.current = clampYaw(targetYawRef.current - 0.032 * frameScale);

        const hudVel = walkVelocityRef?.current || 0;
        if (hudVel !== 0) {
          targetZRef.current = Math.max(
            MIN_Z,
            Math.min(MAX_Z, targetZRef.current + hudVel * frameScale)
          );
        }

        // Gently recenter camera down the corridor when walking forward/back after side-looking
        if (
          (keys.w || keys.s || hudVel !== 0) &&
          !keys.a &&
          !keys.d &&
          activePointerId === null &&
          Math.abs(targetYawRef.current) > 0.01
        ) {
          targetYawRef.current *= Math.exp(-2.6 * dt);
        }
      }

      targetYawRef.current = clampYaw(targetYawRef.current);

      let goalX = 0;
      let goalY = 1.94;
      let goalZ = targetZRef.current;
      let goalLookX = 0;
      let goalLookY = 1.94;
      let goalLookZ = camera.position.z - 8;

      const yawDamp = 1 - Math.exp(-(isTour ? 2.8 : 6.2) * dt);
      if (zFrame) {
        const isLeft = zFrame.side === 'left';
        const vFovRad = THREE.MathUtils.degToRad(camera.fov);
        const halfTan = Math.tan(vFovRad / 2);
        const frameOuterW = 4.65;
        const frameOuterH = 3.16;

        const distForHeight = frameOuterH / 2 / (halfTan * 0.74);
        const distForWidth = frameOuterW / 2 / (halfTan * camera.aspect * 0.9);
        const optimalDist = Math.min(
          WALL_X * 2 - 1.1,
          Math.max(distForHeight, distForWidth)
        );

        const panelSurfaceX = isLeft ? -WALL_X + 0.16 : WALL_X - 0.16;
        goalX = isLeft ? panelSurfaceX + optimalDist : panelSurfaceX - optimalDist;
        goalY = FRAME_Y;
        goalZ = zFrame.z;
        goalLookX = panelSurfaceX;
        goalLookY = FRAME_Y;
        goalLookZ = zFrame.z;
        currentYaw += ((isLeft ? Math.PI / 2 : -Math.PI / 2) - currentYaw) * yawDamp;
      } else {
        currentYaw += (targetYawRef.current - currentYaw) * yawDamp;
        if (isMobile) {
          goalX = Math.sin(currentYaw) * 2.1;
        }
        const speed = Math.abs(goalZ - camera.position.z);
        const strideBob = prefersReducedMotion
          ? 0
          : Math.sin(t * 8.5) * Math.min(0.05, speed * 0.025);
        goalY = 1.94 + strideBob;

        goalLookX = camera.position.x - Math.sin(currentYaw) * 8;
        goalLookY = camera.position.y + Math.sin(pitch) * 5.5;
        goalLookZ = camera.position.z - Math.cos(currentYaw) * 8;
      }

      const camDamp = 1 - Math.exp(-(zFrame ? 7.2 : isTour ? 2.2 : 6.0) * dt);
      const lookDamp = 1 - Math.exp(-(zFrame ? 9.0 : isTour ? 3.2 : 7.2) * dt);
      camera.position.x += (goalX - camera.position.x) * camDamp;
      camera.position.y += (goalY - camera.position.y) * camDamp;
      camera.position.z += (goalZ - camera.position.z) * camDamp;

      targetLookVec.set(goalLookX, goalLookY, goalLookZ);
      lookVec.lerp(targetLookVec, lookDamp);
      camera.lookAt(lookVec);

      playerLight.position.set(camera.position.x, 4.0, camera.position.z - 1.5);
      playerWarmAccent.position.set(camera.position.x, 2.5, camera.position.z - 4.5);

      // Automatic Sliding Glass Entrance Doors + subtle swoosh callback
      const distDoor = Math.abs(camera.position.z - 4.5);
      const openFactor = distDoor < 7.2 ? Math.min(1, (7.2 - distDoor) / 2.2) : 0;
      const isDoorOpening = distDoor < 5.6;
      if (isDoorOpening && !wasDoorOpen) {
        callbacksRef.current.onDoorOpen?.();
      }
      wasDoorOpen = isDoorOpening;
      const slide = openFactor * 2.15;
      const doorDamp = 1 - Math.exp(-6.0 * dt);
      doorLeft.position.x += (-1.26 - slide - doorLeft.position.x) * doorDamp;
      doorRight.position.x += (1.26 + slide - doorRight.position.x) * doorDamp;

      // Update framed artwork trims, lamps & gallery spotlight washes only when dirty
      const popDamp = 1 - Math.exp(-7.5 * dt);
      const isNightHalf = nightMix > 0.5;
      for (let i = 0; i < frameRegistry.length; i++) {
        const entry = frameRegistry[i];
        const isActive =
          entry.frame.id === hoveredFrameId || entry.frame.id === zFrame?.id;
        if (isActive !== entry.wasActive || nightChanged) {
          entry.wasActive = isActive;
          entry.filletMat.color.setHex(isActive ? 0xf96525 : isNightHalf ? 0xe32e2c : 0xc52323);
          entry.bulbMat.color.setHex(isActive || isNightHalf ? 0xffffff : 0xffe4cf);
          entry.washMat.opacity = (isActive ? 0.42 : 0.14) + nightMix * 0.48;
        }
        const targetX = entry.baseX + (isActive ? (entry.frame.side === 'left' ? 0.06 : -0.06) : 0);
        const dx = targetX - entry.frameGroup.position.x;
        if (Math.abs(dx) > 0.0005) {
          entry.frameGroup.position.x += dx * popDamp;
        } else if (dx !== 0) {
          entry.frameGroup.position.x = targetX;
        }
      }

      // Distance-culled ambient centerpiece animations
      const camZ = camera.position.z;
      if (!prefersReducedMotion) {
        if (Math.abs(camZ + 6.2) < 52) {
          lobbyLogoFloater.rotation.y = t * 0.75;
          lobbyLogoFloater.position.y = 2.28 + Math.sin(t * 1.6) * 0.08;
        }

        if (Math.abs(camZ + 66.5) < 52) {
          internRing1.rotation.z = t * 0.55;
          internRing2.rotation.z = -t * 0.42;
        }

        if (Math.abs(camZ + 85.5) < 52) {
          for (let idx = 0; idx < boardroomRings.length; idx++) {
            const r = boardroomRings[idx];
            r.rotation.x += 0.005 * frameScale * (idx % 2 === 0 ? 1 : -1);
            r.rotation.y += 0.007 * frameScale * (idx + 1) * 0.45;
          }
        }

        if (Math.abs(camZ + 109.2) < 52 || pulseSig > 0) {
          const pulseSpd = pulseSig > 0 ? 1.15 : 0.45;
          contactGlobe.rotation.y = t * (pulseSig > 0 ? 0.85 : 0.3);
          contactWire.rotation.y = -t * 0.25;
          for (let i = 0; i < signalPulses.length; i++) {
            const p = signalPulses[i];
            const cycle = (t * pulseSpd + p.phase) % 1;
            const sc = 0.7 + cycle * (pulseSig > 0 ? 2.0 : 1.5);
            p.mesh.scale.set(sc, sc, sc);
            p.mesh.material.opacity = (1 - cycle) * (pulseSig > 0 ? 0.8 : 0.48 + nightMix * 0.25);
          }
        }

        if (moteInst) {
          dummy.scale.set(1, 1, 1);
          for (let i = 0; i < motes.length; i++) {
            const m = motes[i];
            dummy.position.set(m.x, m.baseY + Math.sin(t * m.speed + m.phase) * 0.18, m.z);
            dummy.rotation.set(0, t * m.speed, 0);
            dummy.updateMatrix();
            moteInst.setMatrixAt(i, dummy.matrix);
          }
          moteInst.instanceMatrix.needsUpdate = true;
        }

        const plantAnimRange = isMobile ? 38 : 62;
        for (let i = 0; i < animatedPlants.length; i++) {
          const p = animatedPlants[i];
          if (Math.abs(camZ - p.z) < plantAnimRange) {
            p.canopy.rotation.z = Math.sin(t * 0.85 + p.phase) * p.swayAmp;
            p.canopy.rotation.x = Math.cos(t * 0.62 + p.phase * 1.3) * p.swayAmp * 0.6;
          }
        }
      }

      if (t - lastReportTime > 0.09) {
        lastReportTime = t;
        const progress = Math.max(0, Math.min(1, (MAX_Z - camera.position.z) / (MAX_Z - MIN_Z)));
        let activeIdx = 0;
        for (let i = 0; i < OFFICE_ROOMS.length; i++) {
          if (camera.position.z <= OFFICE_ROOMS[i].cameraZ + 5.5) {
            activeIdx = i;
          }
        }
        // Only emit React state update when the visitor actually moved or changed rooms (0 idle re-renders!)
        if (
          Math.abs(progress - lastReportedProgress) > 0.002 ||
          activeIdx !== lastReportedRoomIdx
        ) {
          lastReportedProgress = progress;
          lastReportedRoomIdx = activeIdx;
          callbacksRef.current.onCameraUpdate?.({
            z: camera.position.z,
            progress,
            activeRoomIndex: activeIdx,
          });
        }
      }

      renderer.render(scene, camera);

      if (!didSignalReady) {
        didSignalReady = true;
        callbacksRef.current.onReady?.();
      }
    };

    if (!isTabHidden) {
      animate();
    } else {
      callbacksRef.current.onReady?.();
    }

    return () => {
      isDisposed = true;
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      domEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', resetKeys);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);

      // Deduplicated GPU geometry, material, and texture cleanup (zero double-dispose)
      const disposedGeos = new Set();
      const disposedMats = new Set();
      scene.traverse((obj) => {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m && !disposedMats.has(m)) {
              disposedMats.add(m);
              m.dispose();
            }
          });
        }
      });
      activeTextures.forEach((tx) => disposeTexture(tx));
      activeTextures.clear();
      renderer.dispose();

      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [targetZRef, targetYawRef, walkVelocityRef]);

  if (webglError) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-3 bg-white p-6 text-center">
        <img src="/logo.png" alt="UpScripts" className="h-10 w-auto" />
        <p className="font-display text-base font-bold text-[#141112]">
          3D WebGL View Unavailable
        </p>
        <p className="max-w-xs text-xs text-[#57534E]">
          Your browser paused WebGL graphics. Refresh the page or use the top menu to
          contact UpScripts directly.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 cursor-grab select-none touch-none"
      aria-label="Interactive 3D UpScripts Office with Framed Wall Artworks"
    />
  );
});

export default OfficeWorld3D;
