import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  OFFICE_WALL_FRAMES,
  OFFICE_ROOMS,
  createWallFrameTexture,
  createRoomSignTexture,
} from '../utils/wallFrameArt';

/**
 * Full-Screen 3D First-Person UpScripts Office Walkthrough.
 * Optimized for mobile GPUs, portrait FOV, touch swipe-to-walk + swipe-to-look,
 * raycast tap-to-inspect on all 18 physical wall photo frames, and full GPU cleanup.
 */
export default function OfficeWorld3D({
  targetZRef,
  targetYawRef,
  walkVelocityRef,
  selectedFrame,
  contactPulseSignal = 0,
  onSelectFrame,
  onHoverFrame,
  onCameraUpdate,
}) {
  const containerRef = useRef(null);
  const callbacksRef = useRef({
    onSelectFrame,
    onHoverFrame,
    onCameraUpdate,
  });
  const stateRef = useRef({
    selectedFrame,
    contactPulseSignal,
  });
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    callbacksRef.current = { onSelectFrame, onHoverFrame, onCameraUpdate };
  }, [onSelectFrame, onHoverFrame, onCameraUpdate]);

  useEffect(() => {
    stateRef.current = { selectedFrame, contactPulseSignal };
  }, [selectedFrame, contactPulseSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const initW = window.innerWidth;
    const initH = window.innerHeight;
    let isMobile = initW < 768;
    const maxAniso = Math.min(
      isMobile ? 4 : 16,
      renderer.capabilities.getMaxAnisotropy?.() || 4
    );

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(initW, initH);
    renderer.setClearColor(0xf8f5f3, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8f5f3);
    scene.fog = new THREE.FogExp2(0xf8f5f3, 0.0155);

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 76 : 55,
      initW / initH,
      0.1,
      175
    );
    camera.position.set(0, 1.92, 9.6);

    // ===== ARCHITECTURAL OFFICE LIGHTING =====
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xf2e3dc, 1.5);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffaf6, 1.45);
    sunLight.position.set(5, 14, 12);
    scene.add(sunLight);

    const playerLight = new THREE.PointLight(0xffffff, 18, 30);
    const playerWarmAccent = new THREE.PointLight(0xf96525, 11, 24);
    scene.add(playerLight, playerWarmAccent);

    const createdTextures = [];

    // Brand gradient texture
    const gradCanvas = document.createElement('canvas');
    gradCanvas.width = 256;
    gradCanvas.height = 256;
    const gCtx = gradCanvas.getContext('2d');
    const grad = gCtx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0.0, '#A61F1F');
    grad.addColorStop(0.35, '#C52323');
    grad.addColorStop(0.68, '#E32E2C');
    grad.addColorStop(1.0, '#F96525');
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 256, 256);
    const brandGradTex = new THREE.CanvasTexture(gradCanvas);
    brandGradTex.colorSpace = THREE.SRGBColorSpace;
    createdTextures.push(brandGradTex);

    // Architectural terrazzo tile floor texture
    const floorCanvas = document.createElement('canvas');
    floorCanvas.width = 256;
    floorCanvas.height = 256;
    const fCtx = floorCanvas.getContext('2d');
    fCtx.fillStyle = '#FFFFFF';
    fCtx.fillRect(0, 0, 256, 256);
    fCtx.strokeStyle = 'rgba(166, 31, 31, 0.08)';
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
    createdTextures.push(floorTex);

    const floorMat = isMobile
      ? new THREE.MeshStandardMaterial({
          map: floorTex,
          roughness: 0.3,
          metalness: 0.05,
        })
      : new THREE.MeshPhysicalMaterial({
          map: floorTex,
          roughness: 0.22,
          metalness: 0.04,
          clearcoat: 0.58,
          clearcoatRoughness: 0.16,
        });

    const whiteWallMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.02,
    });

    const galleryWallMat = new THREE.MeshStandardMaterial({
      color: 0xf6f2ef,
      roughness: 0.52,
      metalness: 0.01,
    });

    const darkFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1b1817,
      roughness: 0.3,
      metalness: 0.5,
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

    const plantLeafMat = new THREE.MeshStandardMaterial({
      color: 0x2d6a4f,
      roughness: 0.62,
    });

    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xe32e2c });
    const warmLedMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Load uploaded UpScripts Logo
    const textureLoader = new THREE.TextureLoader();
    const logoTex = textureLoader.load('/logo.png');
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = maxAniso;
    createdTextures.push(logoTex);
    const logoMat = new THREE.MeshBasicMaterial({
      map: logoTex,
      transparent: true,
      alphaTest: 0.05,
      side: THREE.DoubleSide,
    });

    // ===== CONTINUOUS ARCHITECTURAL OFFICE CORRIDOR SHELL =====
    const WALL_X = 6.3;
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

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2 + 0.4, 150), whiteWallMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 4.9, -56);
    officeShell.add(ceiling);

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

    const beamGeo = new THREE.BoxGeometry(WALL_X * 2, 0.24, 0.3);
    const lightBarGeo = new THREE.BoxGeometry(3.4, 0.06, 0.14);
    for (let z = 6; z >= -116; z -= 8) {
      const beam = new THREE.Mesh(beamGeo, whiteWallMat);
      beam.position.set(0, 4.78, z);
      const lightBar = new THREE.Mesh(lightBarGeo, warmLedMat);
      lightBar.position.set(0, 4.63, z);
      officeShell.add(beam, lightBar);
    }

    // Hanging Overhead Room Signboards
    const addRoomSign = (zPos, roomNum, title, subtitle) => {
      const signGroup = new THREE.Group();
      const signTex = createRoomSignTexture(roomNum, title, subtitle, maxAniso, isMobile);
      createdTextures.push(signTex);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(3.7, 0.8, 0.08),
        [
          brandGlossMat,
          brandGlossMat,
          whiteWallMat,
          brandGlossMat,
          new THREE.MeshBasicMaterial({ map: signTex }),
          whiteWallMat,
        ]
      );
      signGroup.add(board);
      const rodGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.85, 8);
      const rodL = new THREE.Mesh(rodGeo, darkFrameMat);
      rodL.position.set(-1.45, 0.82, 0);
      const rodR = new THREE.Mesh(rodGeo, darkFrameMat);
      rodR.position.set(1.45, 0.82, 0);
      signGroup.add(rodL, rodR);
      signGroup.position.set(0, 4.02, zPos);
      officeShell.add(signGroup);
    };

    addRoomSign(4.2, 'Welcome to UpScripts', 'RECEPTION LOBBY', 'Tap Any Wall Frame to Inspect');
    addRoomSign(-11.0, 'Room 02 • Left & Right Walls', 'SERVICES STUDIO', '6 Core IT Engineering Services');
    addRoomSign(-36.0, 'Room 03 • Left & Right Walls', 'PORTFOLIO GALLERY', '6 Verified Client Case Studies');
    addRoomSign(-60.5, 'Room 04 • Left & Right Walls', 'INTERNSHIP LAB', '4 Practical Tracks • 3-Month Online Cohort');
    addRoomSign(-80.0, 'Room 05 • Left & Right Walls', 'EXECUTIVE BOARDROOM', 'About UpScripts & 3 Value Pillars');
    addRoomSign(-99.5, 'Room 06 • Left & Right Walls', 'CLIENT LOUNGE', 'Thrissur Contact Desk & Inquiry Form');

    // Shared Potted Plant Geometries (keeps GPU memory lean!)
    const potGeo = new THREE.CylinderGeometry(0.26, 0.2, 0.48, 16);
    const potTrimGeo = new THREE.TorusGeometry(0.26, 0.016, 8, 20);
    const leafGeo = new THREE.IcosahedronGeometry(0.2, 1);

    const createPlant = (x, z) => {
      const g = new THREE.Group();
      const pot = new THREE.Mesh(potGeo, whiteWallMat);
      pot.position.y = 0.24;
      const trim = new THREE.Mesh(potTrimGeo, brandGlossMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 0.46;
      g.add(pot, trim);
      for (let i = 0; i < 4; i++) {
        const bush = new THREE.Mesh(leafGeo, plantLeafMat);
        const s = 1 - i * 0.1;
        bush.scale.setScalar(s);
        bush.position.set(
          Math.cos(i * 1.6) * 0.09,
          0.64 + i * 0.13,
          Math.sin(i * 1.6) * 0.09
        );
        g.add(bush);
      }
      g.position.set(x, 0, z);
      return g;
    };

    // ===== MOUNT ALL 18 INTERACTIVE 3D WALL PHOTO FRAMES ON BOTH WALLS =====
    const artW = 4.3;
    const artH = 2.82;
    const outerBoxGeo = new THREE.BoxGeometry(artW + 0.34, artH + 0.34, 0.14);
    const filletBoxGeo = new THREE.BoxGeometry(artW + 0.16, artH + 0.16, 0.08);
    const matBoxGeo = new THREE.BoxGeometry(artW + 0.1, artH + 0.1, 0.06);
    const artPlaneGeo = new THREE.PlaneGeometry(artW, artH);
    const armGeo = new THREE.BoxGeometry(0.04, 0.04, 0.36);
    const lampBarGeo = new THREE.BoxGeometry(1.7, 0.07, 0.1);
    const bulbGeo = new THREE.BoxGeometry(1.52, 0.03, 0.05);

    const clickableMeshes = [];
    const frameRegistry = [];

    OFFICE_WALL_FRAMES.forEach((frame) => {
      const isLeft = frame.side === 'left';
      const frameGroup = new THREE.Group();

      const outerBox = new THREE.Mesh(outerBoxGeo, darkFrameMat);
      outerBox.position.z = -0.05;
      frameGroup.add(outerBox);

      const filletMat = new THREE.MeshBasicMaterial({ color: 0xc52323 });
      const filletBox = new THREE.Mesh(filletBoxGeo, filletMat);
      filletBox.position.z = 0.01;
      frameGroup.add(filletBox);

      const matBox = new THREE.Mesh(matBoxGeo, whiteWallMat);
      matBox.position.z = 0.035;
      frameGroup.add(matBox);

      const artTex = createWallFrameTexture(frame, maxAniso, isMobile);
      createdTextures.push(artTex);
      const artMesh = new THREE.Mesh(
        artPlaneGeo,
        new THREE.MeshBasicMaterial({ map: artTex })
      );
      artMesh.position.z = 0.072;
      artMesh.userData = { frame };
      frameGroup.add(artMesh);
      clickableMeshes.push(artMesh);

      const armL = new THREE.Mesh(armGeo, darkFrameMat);
      armL.position.set(-0.65, artH / 2 + 0.32, 0.14);
      const armR = new THREE.Mesh(armGeo, darkFrameMat);
      armR.position.set(0.65, artH / 2 + 0.32, 0.14);
      const lampBar = new THREE.Mesh(lampBarGeo, darkFrameMat);
      lampBar.position.set(0, artH / 2 + 0.32, 0.32);
      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe8d6 });
      const bulbStrip = new THREE.Mesh(bulbGeo, bulbMat);
      bulbStrip.position.set(0, artH / 2 + 0.28, 0.32);
      frameGroup.add(armL, armR, lampBar, bulbStrip);

      frameGroup.position.set(isLeft ? -WALL_X + 0.08 : WALL_X - 0.08, 2.08, frame.z);
      frameGroup.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
      scene.add(frameGroup);

      frameRegistry.push({
        frame,
        frameGroup,
        filletMat,
        bulbMat,
        baseX: frameGroup.position.x,
      });
    });

    // ===== ARCHITECTURAL OFFICE FURNISHINGS =====
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(WALL_X * 2, 1.2, 0.2), whiteWallMat);
    headerBar.position.set(0, 4.3, 4.5);
    scene.add(headerBar);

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

    // Reception Lobby Pedestal & Floating UpScripts Logo Medallion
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
    lobbyLogoFloater.position.set(0, 2.25, -6.2);
    scene.add(lobbyPedestal, lobbyPedestalRim, lobbyLogoFloater);

    scene.add(
      createPlant(-4.8, 3.2),
      createPlant(4.8, 3.2),
      createPlant(-4.8, -10.0),
      createPlant(4.8, -10.0),
      createPlant(-4.8, -35.2),
      createPlant(4.8, -35.2),
      createPlant(-4.8, -59.5),
      createPlant(4.8, -59.5),
      createPlant(-4.8, -79.2),
      createPlant(4.8, -79.2),
      createPlant(-4.8, -98.5),
      createPlant(4.8, -98.5)
    );

    // Internship Lab Central Holographic Rings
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

    // Executive Boardroom Conference Table & 3 Pillar Rings
    const confTable = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 5.0), whiteWallMat);
    confTable.position.set(0, 0.78, -85.5);
    const confTrim = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.035, 5.04), brandGlossMat);
    confTrim.position.set(0, 0.73, -85.5);
    const confLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 0.3), darkFrameMat);
    confLeg1.position.set(0, 0.36, -83.8);
    const confLeg2 = confLeg1.clone();
    confLeg2.position.z = -87.2;
    scene.add(confTable, confTrim, confLeg1, confLeg2);

    const boardroomRings = [0, 1, 2].map((idx) => {
      const r = new THREE.Mesh(
        new THREE.TorusGeometry(0.72 + idx * 0.2, 0.025, 12, 56),
        idx === 1 ? whiteWallMat : brandGlossMat
      );
      r.position.set(0, 2.35, -85.5);
      r.rotation.set(idx * 0.8 + 0.3, idx * 1.1, idx * 0.4);
      scene.add(r);
      return r;
    });

    // Client Lounge Back Wall Crest & Thrissur Signal Beacon
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2 + 0.4, 4.9), whiteWallMat);
    backWall.position.set(0, 2.45, -115);
    const backFrameOuter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.2, 0.14), darkFrameMat);
    backFrameOuter.position.set(0, 2.45, -114.85);
    const backFrameFillet = new THREE.Mesh(new THREE.BoxGeometry(5.36, 2.96, 0.16), brandGlossMat);
    backFrameFillet.position.set(0, 2.45, -114.82);
    const backFrameMat = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 0.18), whiteWallMat);
    backFrameMat.position.set(0, 2.45, -114.79);
    const backLogo = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.18), logoMat);
    backLogo.position.set(0, 2.45, -114.68);
    scene.add(backWall, backFrameOuter, backFrameFillet, backFrameMat, backLogo);

    const signalPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.8, 0.55, 32),
      whiteWallMat
    );
    signalPedestal.position.set(0, 0.275, -108.5);
    const contactGlobe = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.58, 2),
      whiteWallMat
    );
    contactGlobe.position.set(0, 1.38, -108.5);
    const contactWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.65, 2)),
      new THREE.LineBasicMaterial({ color: 0xf96525, transparent: true, opacity: 0.5 })
    );
    contactWire.position.copy(contactGlobe.position);
    scene.add(signalPedestal, contactGlobe, contactWire);

    const signalPulses = [0, 1, 2].map((idx) => {
      const pulse = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.02, 10, 56),
        new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0xe32e2c : 0xf96525,
          transparent: true,
          opacity: 0.52,
        })
      );
      pulse.rotation.x = Math.PI / 2;
      pulse.position.set(0, 0.58, -108.5);
      scene.add(pulse);
      return { mesh: pulse, phase: idx * 0.33 };
    });

    // ===== INTERACTIVE CONTROLS: AXIS-LOCKED MOBILE SWIPE + WHEEL WALK + RAYCAST CLICK =====
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    let activePointerId = null;
    let pointerDragged = false;
    let touchAxis = null; // 'x' (look left/right) or 'y' (walk forward/back) on touch devices
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;
    let pitch = 0;
    let hoveredFrameId = null;

    const keys = { w: false, s: false, a: false, d: false };
    const MIN_Z = -105.5;
    const MAX_Z = 10.2;
    const MAX_YAW = Math.PI * 0.62; // Prevents dizzy over-spinning while comfortably viewing both walls!

    const clampYaw = (y) => Math.max(-MAX_YAW, Math.min(MAX_YAW, y));

    const domEl = renderer.domElement;

    const updateRayHover = (clientX, clientY) => {
      if (stateRef.current.selectedFrame) return;
      const rect = domEl.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const hitFrame = hits.length > 0 ? hits[0].object.userData.frame : null;
      const nextId = hitFrame ? hitFrame.id : null;
      if (nextId !== hoveredFrameId) {
        hoveredFrameId = nextId;
        domEl.style.cursor = hitFrame ? 'pointer' : 'grab';
        callbacksRef.current.onHoverFrame?.(hitFrame);
      }
    };

    const onPointerDown = (e) => {
      if (stateRef.current.selectedFrame) return;
      if (activePointerId !== null) return; // Ignore second finger in multi-touch
      activePointerId = e.pointerId;
      pointerDragged = false;
      touchAxis = null;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      domEl.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (stateRef.current.selectedFrame) return;

      if (activePointerId !== null && e.pointerId === activePointerId) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        const totalDx = e.clientX - downX;
        const totalDy = e.clientY - downY;
        const dist = Math.hypot(totalDx, totalDy);
        const dragThreshold = e.pointerType === 'touch' ? 12 : 6;

        if (dist > dragThreshold) {
          pointerDragged = true;
        }

        if (e.pointerType === 'touch') {
          if (!touchAxis && dist > 10) {
            touchAxis = Math.abs(totalDy) > Math.abs(totalDx) ? 'y' : 'x';
          }
          if (touchAxis === 'y') {
            // Natural mobile scroll: swiping finger UP (dy < 0) walks FORWARD deeper into office!
            targetZRef.current = Math.max(
              MIN_Z,
              Math.min(MAX_Z, targetZRef.current + dy * 0.055)
            );
          } else if (touchAxis === 'x') {
            // Grab-and-drag pan: dragging right pulls Left Wall into view; dragging left pulls Right Wall into view
            targetYawRef.current = clampYaw(targetYawRef.current + dx * 0.0065);
          }
        } else {
          // Desktop mouse drag-to-look
          targetYawRef.current = clampYaw(targetYawRef.current + dx * 0.0052);
          pitch = Math.max(-0.38, Math.min(0.38, pitch + dy * 0.003));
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
      domEl.style.cursor = hoveredFrameId ? 'pointer' : 'grab';

      if (!pointerDragged && !stateRef.current.selectedFrame) {
        const rect = domEl.getBoundingClientRect();
        pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length > 0) {
          const frame = hits[0].object.userData.frame;
          callbacksRef.current.onSelectFrame?.(frame);
        }
      }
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
      if (stateRef.current.selectedFrame) return;
      e.preventDefault();
      targetZRef.current = Math.max(
        MIN_Z,
        Math.min(MAX_Z, targetZRef.current - e.deltaY * 0.018)
      );
      if (Math.abs(e.deltaY) > 12) {
        targetYawRef.current *= 0.88;
      }
    };

    const onKeyDown = (e) => {
      if (stateRef.current.selectedFrame) return;
      const k = e.key.toLowerCase();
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
      setWebglError(true);
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    domEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    domEl.addEventListener('webglcontextlost', onContextLost);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      isMobile = w < 768;
      // Wider vertical FOV on narrow portrait phones ensures full 4.6m wall frames fit edge-to-edge!
      camera.fov = isMobile ? (w / h < 0.6 ? 78 : 70) : 55;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.setSize(w, h);
    };
    onResize();
    window.addEventListener('resize', onResize);

    // Pause rendering when mobile tab is backgrounded to save battery
    let isTabHidden = false;
    const onVisibilityChange = () => {
      isTabHidden = document.visibilityState === 'hidden';
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // ===== 60FPS WALKTHROUGH LOOP =====
    const clock = new THREE.Clock();
    let animId;
    let currentYaw = 0;
    let lastReportTime = 0;
    const lookVec = new THREE.Vector3();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (isTabHidden) return;
      const t = clock.getElapsedTime();
      const { selectedFrame: selFrame, contactPulseSignal: pulseSig } = stateRef.current;

      // Keyboard & Hold-to-Walk HUD velocity
      if (!selFrame) {
        if (keys.w) targetZRef.current = Math.max(MIN_Z, targetZRef.current - 0.16);
        if (keys.s) targetZRef.current = Math.min(MAX_Z, targetZRef.current + 0.16);
        if (keys.a) targetYawRef.current = clampYaw(targetYawRef.current + 0.032);
        if (keys.d) targetYawRef.current = clampYaw(targetYawRef.current - 0.032);

        const hudVel = walkVelocityRef?.current || 0;
        if (hudVel !== 0) {
          targetZRef.current = Math.max(
            MIN_Z,
            Math.min(MAX_Z, targetZRef.current + hudVel)
          );
        }
      }

      targetYawRef.current = clampYaw(targetYawRef.current);

      let goalX = 0;
      let goalY = 1.92;
      let goalZ = targetZRef.current;
      let goalLookX = 0;
      let goalLookY = 1.92;
      let goalLookZ = camera.position.z - 8;

      if (selFrame && selFrame.kind !== 'footer') {
        // Step cleanly across corridor on portrait mobile so the ENTIRE 4.6m wall frame fits uncropped!
        const isLeft = selFrame.side === 'left';
        const distFromWall = isMobile ? 7.5 : 4.2;
        goalX = isLeft ? -WALL_X + distFromWall : WALL_X - distFromWall;
        goalY = 2.06;
        goalZ = selFrame.z;
        goalLookX = isLeft ? -WALL_X : WALL_X;
        goalLookY = 2.08;
        goalLookZ = selFrame.z;
      } else {
        currentYaw += (targetYawRef.current - currentYaw) * 0.1;
        // On portrait mobile, turning toward Left or Right Wall shifts slightly across corridor so frames fit 100% uncropped
        if (isMobile) {
          goalX = Math.sin(currentYaw) * 2.1;
        }
        const speed = Math.abs(goalZ - camera.position.z);
        const strideBob = Math.sin(t * 9) * Math.min(0.055, speed * 0.03);
        goalY = 1.92 + strideBob;

        goalLookX = camera.position.x - Math.sin(currentYaw) * 8;
        goalLookY = camera.position.y + Math.sin(pitch) * 5.5;
        goalLookZ = camera.position.z - Math.cos(currentYaw) * 8;
      }

      camera.position.x += (goalX - camera.position.x) * 0.085;
      camera.position.y += (goalY - camera.position.y) * 0.085;
      camera.position.z += (goalZ - camera.position.z) * 0.09;

      lookVec.lerp(new THREE.Vector3(goalLookX, goalLookY, goalLookZ), 0.11);
      camera.lookAt(lookVec);

      playerLight.position.set(camera.position.x, 4.0, camera.position.z - 1.5);
      playerWarmAccent.position.set(camera.position.x, 2.5, camera.position.z - 4.5);

      // Automatic Sliding Glass Entrance Doors
      const distDoor = Math.abs(camera.position.z - 4.5);
      const openFactor = distDoor < 6.5 ? Math.min(1, (6.5 - distDoor) / 2.6) : 0;
      const slide = openFactor * 2.15;
      doorLeft.position.x += (-1.26 - slide - doorLeft.position.x) * 0.1;
      doorRight.position.x += (1.26 + slide - doorRight.position.x) * 0.1;

      frameRegistry.forEach((entry) => {
        const isActive =
          entry.frame.id === hoveredFrameId || entry.frame.id === selFrame?.id;
        entry.filletMat.color.setHex(isActive ? 0xf96525 : 0xc52323);
        entry.bulbMat.color.setHex(isActive ? 0xffffff : 0xffe4cf);
        const popOffset = isActive ? (entry.frame.side === 'left' ? 0.08 : -0.08) : 0;
        entry.frameGroup.position.x +=
          (entry.baseX + popOffset - entry.frameGroup.position.x) * 0.12;
      });

      lobbyLogoFloater.rotation.y = t * 0.75;
      lobbyLogoFloater.position.y = 2.25 + Math.sin(t * 1.6) * 0.08;

      internRing1.rotation.z = t * 0.55;
      internRing2.rotation.z = -t * 0.42;

      boardroomRings.forEach((r, idx) => {
        r.rotation.x += 0.005 * (idx % 2 === 0 ? 1 : -1);
        r.rotation.y += 0.007 * (idx + 1) * 0.45;
      });

      const pulseSpd = pulseSig > 0 ? 1.15 : 0.45;
      contactGlobe.rotation.y = t * (pulseSig > 0 ? 0.85 : 0.3);
      contactWire.rotation.y = -t * 0.25;
      signalPulses.forEach((p) => {
        const cycle = (t * pulseSpd + p.phase) % 1;
        const sc = 0.7 + cycle * (pulseSig > 0 ? 2.0 : 1.5);
        p.mesh.scale.set(sc, sc, sc);
        p.mesh.material.opacity = (1 - cycle) * (pulseSig > 0 ? 0.78 : 0.48);
      });

      if (t - lastReportTime > 0.08) {
        lastReportTime = t;
        const progress = Math.max(0, Math.min(1, (MAX_Z - camera.position.z) / (MAX_Z - MIN_Z)));
        let activeIdx = 0;
        for (let i = 0; i < OFFICE_ROOMS.length; i++) {
          if (camera.position.z <= OFFICE_ROOMS[i].cameraZ + 5.5) {
            activeIdx = i;
          }
        }
        callbacksRef.current.onCameraUpdate?.({
          z: camera.position.z,
          progress,
          activeRoomIndex: activeIdx,
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      domEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);

      // Full GPU geometry, material, and texture cleanup
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      createdTextures.forEach((tx) => tx.dispose());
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
}
