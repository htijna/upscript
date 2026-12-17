import * as THREE from 'three';
import {
  SITE_CONFIG,
  SERVICES,
  PORTFOLIO_PROJECTS,
  INTERNSHIP_TRACKS,
  INTERNSHIP_STEPS,
  VALUE_PILLARS,
} from '../data/siteData';

/**
 * Manifest of all 6 rooms and 18 physical 3D photo frames mounted directly
 * on the Left Wall (x = -6.3) and Right Wall (x = +6.3) of the UpScripts 3D Office.
 */
export const CORRIDOR_MIN_Z = -105.5;
export const CORRIDOR_MAX_Z = 11.2;

export const OFFICE_ROOMS = [
  { id: 'home', label: 'Home', roomName: 'Reception Lobby', cameraZ: 10.2 },
  { id: 'services', label: 'Services', roomName: 'Services Studio', cameraZ: -12.5 },
  { id: 'portfolio', label: 'Portfolio', roomName: 'Portfolio Gallery', cameraZ: -37.5 },
  { id: 'internships', label: 'Internships', roomName: 'Internship Lab', cameraZ: -62.5 },
  { id: 'about', label: 'About', roomName: 'Boardroom', cameraZ: -81.5 },
  { id: 'contact', label: 'Contact', roomName: 'Client Lounge', cameraZ: -101.0 },
];

export const OFFICE_WALL_FRAMES = [
  // ===== ROOM 01: RECEPTION LOBBY =====
  {
    id: 'lobby-welcome',
    roomId: 'home',
    side: 'left',
    z: -1.8,
    eyebrow: 'ROOM 01 • RECEPTION LOBBY • THRISSUR, KERALA',
    title: 'Engineering Digital Solutions & Future Tech Talent.',
    body: 'From custom web development and network architecture to cybersecurity testing and hands-on online internships—UpScripts helps businesses scale securely and students grow faster.',
    detailNote:
      'Headquartered in Thrissur, Kerala • Walk forward through the office to inspect all 6 IT services, client case studies, and student internship tracks.',
    highlights: ['6 Core IT Services', '4 Internship Tracks', 'Security-First'],
    ctaLabel: 'Explore Office & Services',
    kind: 'hero',
    theme: 'light',
  },
  {
    id: 'lobby-console',
    roomId: 'home',
    side: 'right',
    z: -1.8,
    eyebrow: 'LIVE STUDIO STACK • UPSCRIPTS-CLI',
    title: 'Production Engineering & Mentorship Studio',
    body: '$ npx upscripts deploy --edge\n✓ Full-Stack Web Apps & Zero-Trust Networks\n✓ OWASP Security Audits & Data Continuity\n✓ 3-Month Project-Based Student Internships',
    detailNote:
      'Click any wall panel across all 6 rooms to zoom straight in for crystal-clear reading.',
    highlights: ['Web • Net • Cyber', 'Thrissur, Kerala', 'Zero-Bloat Stack'],
    ctaLabel: 'UpScripts Studio Live',
    kind: 'console',
    theme: 'brand',
  },

  // ===== ROOM 02: ENGINEERING & SERVICES STUDIO (6 FRAMED SERVICES ON BOTH WALLS) =====
  ...SERVICES.map((srv, idx) => ({
    id: `service-${srv.id}`,
    roomId: 'services',
    side: idx % 2 === 0 ? 'left' : 'right',
    z: -16.5 - Math.floor(idx / 2) * 6.5,
    eyebrow: `SERVICES STUDIO • BAY 0${idx + 1} • ${srv.tag.toUpperCase()}`,
    title: srv.title,
    body: srv.description,
    detailNote:
      'Delivered directly by UpScripts engineers in Thrissur with security-first architecture, transparent milestones, and dedicated post-launch support.',
    highlights: ['Production-Grade', 'Thrissur Engineers', srv.tag],
    ctaLabel: 'Request This Service',
    kind: 'service',
    payload: srv,
    theme: 'light',
  })),

  // ===== ROOM 03: CLIENT SHOWCASE PORTFOLIO GALLERY (6 FRAMED EXHIBITS ON BOTH WALLS) =====
  ...PORTFOLIO_PROJECTS.map((proj, idx) => ({
    id: `portfolio-${proj.id}`,
    roomId: 'portfolio',
    side: idx % 2 === 0 ? 'left' : 'right',
    z: -41.5 - Math.floor(idx / 2) * 6.5,
    eyebrow: `PORTFOLIO GALLERY • EXHIBIT 0${idx + 1} • ${proj.category.toUpperCase()}`,
    title: proj.title,
    body: `${proj.summary}\n\nChallenge: ${proj.challenge}\nSolution: ${proj.solution}`,
    detailNote: `Client: ${proj.client} • Benchmarks: ${proj.metrics
      .map((m) => `${m.label}: ${m.value}`)
      .join('  |  ')}`,
    highlights: [proj.impact, proj.stack[0], proj.stack[1]],
    ctaLabel: 'Build Something Similar',
    kind: 'portfolio',
    payload: proj,
    theme: 'light',
  })),

  // ===== ROOM 04: STUDENT INTERNSHIP LAB =====
  {
    id: 'intern-tracks',
    roomId: 'internships',
    side: 'left',
    z: -66.5,
    eyebrow: 'ROOM 04 • INTERNSHIP LAB • 4 PRACTICAL TRACKS',
    title: 'Hands-On Online Student Internships',
    body: INTERNSHIP_TRACKS.map((t, i) => `0${i + 1}. ${t.title} — ${t.skills}`).join('\n'),
    detailNote:
      '3-Step Flow: 01 Apply  →  02 Work on Real Projects  →  03 Earn Experience & Verified Certificate.',
    highlights: ['01 Apply', '02 Real Projects', '03 Certificate'],
    ctaLabel: 'Apply for Internship',
    kind: 'internships',
    theme: 'light',
  },
  {
    id: 'intern-cohort',
    roomId: 'internships',
    side: 'right',
    z: -66.5,
    eyebrow: 'CURRENT / UPCOMING COHORT • 100% ONLINE',
    title: '3-Month Online Program',
    body: `Batch Dates: ${SITE_CONFIG.batchDates}\n\n${INTERNSHIP_STEPS.map(
      (s) => `Step ${s.step} (${s.title}): ${s.description}`
    ).join('\n')}`,
    detailNote:
      '100% online • College-friendly sprint hours • Weekly mentor code reviews & GitHub portfolio.',
    highlights: ['Mentor Reviews', 'GitHub Portfolio', 'Verified Cert'],
    ctaLabel: 'Apply Now',
    kind: 'internships',
    theme: 'brand',
  },

  // ===== ROOM 05: EXECUTIVE GLASS BOARDROOM =====
  {
    id: 'about-story',
    roomId: 'about',
    side: 'left',
    z: -85.5,
    eyebrow: 'ROOM 05 • EXECUTIVE BOARDROOM • ABOUT UPSCRIPTS',
    title: 'Built in Thrissur for Reliable Systems & Rising Talent.',
    body: 'UpScripts is an IT services and student internship startup headquartered in Thrissur, Kerala. We partner with growing businesses to engineer modern web products, resilient networks, and secure workflows while mentoring future engineers.',
    detailNote:
      'Bridging production IT engineering for businesses with real-world hands-on mentorship for college students.',
    highlights: ['Thrissur, Kerala', 'IT Services + Talent', 'Zero-Bloat Stack'],
    ctaLabel: 'Connect With Our Team',
    kind: 'about',
    theme: 'light',
  },
  {
    id: 'about-pillars',
    roomId: 'about',
    side: 'right',
    z: -85.5,
    eyebrow: 'WHY UPSCRIPTS • 3 CORE VALUE PILLARS',
    title: 'Engineering Standards We Live By',
    body: VALUE_PILLARS.map((p, i) => `0${i + 1}. ${p.title}: ${p.description}`).join('\n'),
    detailNote:
      'Clear timelines, zero hidden surprises, and direct communication with active engineers.',
    highlights: VALUE_PILLARS.map((p) => p.metric),
    ctaLabel: 'Start a Conversation',
    kind: 'about',
    theme: 'light',
  },

  // ===== ROOM 06: CLIENT CONSULTATION LOUNGE =====
  {
    id: 'contact-direct',
    roomId: 'contact',
    side: 'left',
    z: -105.0,
    eyebrow: 'ROOM 06 • CLIENT LOUNGE • DIRECT CONTACT',
    title: 'Visit or Connect with UpScripts',
    body: `Location: ${SITE_CONFIG.locationFull}\nEmail: ${SITE_CONFIG.email}\nPhone / WhatsApp: ${SITE_CONFIG.phone}\n\nTypical response time: under 24 business hours.`,
    detailNote:
      'Available for business IT consultations, security testing scopes, and college internship inquiries.',
    highlights: ['Thrissur, Kerala', 'Direct Engineers', 'Fast Response'],
    ctaLabel: 'Open Inquiry Form',
    kind: 'contact',
    theme: 'light',
  },
  {
    id: 'contact-form-frame',
    roomId: 'contact',
    side: 'right',
    z: -105.0,
    eyebrow: 'START A PROJECT OR INTERNSHIP',
    title: 'Send Us an Inquiry Today',
    body: 'Choose from all 6 IT Services, Internship Application, or General Inquiry—and send your requirements directly to our Thrissur team.\n\nUse the "Open Inquiry Form" button below to submit your message instantly.',
    detailNote:
      'Services: Web Design • Networks • Cybersecurity • Digital Transformation • Tech Support • Data Recovery.',
    highlights: ['All 6 IT Services', 'Internship Form', 'Instant Reply'],
    ctaLabel: 'Open Inquiry Form',
    kind: 'contact',
    theme: 'brand',
  },
];

/**
 * Cross-browser rounded rectangle helper (compatible with all iOS/Android WebViews).
 */
function drawRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Safe word-wrapping helper with strict vertical ceiling (`maxY`).
 */
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxY) {
  const paragraphs = text.split('\n');
  let cursorY = y;

  for (const para of paragraphs) {
    if (!para.trim()) {
      cursorY += lineHeight * 0.35;
      continue;
    }
    const words = para.split(' ');
    let line = '';

    for (let n = 0; n < words.length; n++) {
      const testLine = line ? `${line} ${words[n]}` : words[n];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        if (cursorY > maxY) return cursorY;
        ctx.fillText(line, x, cursorY);
        cursorY += lineHeight;
        line = words[n];
      } else {
        line = testLine;
      }
    }

    if (line) {
      if (cursorY > maxY) return cursorY;
      ctx.fillText(line, x, cursorY);
      cursorY += lineHeight;
    }
  }
  return cursorY;
}

/**
 * Renders a razor-sharp gallery poster CanvasTexture.
 * Supports two quality tiers:
 *  - Normal corridor walk: crisp 1280x840 (desktop) / 896x588 (mobile)
 *  - Zoomed-in Ultra-HD (`highRes = true`): 2560x1680 (desktop) / 1792x1176 (mobile)
 *    with LinearFilter magnification & max anisotropy for zero blur when zoomed right up to a panel!
 */
export function createWallFrameTexture(
  frame,
  maxAnisotropy = 8,
  isMobile = false,
  highRes = false,
  isLowEnd = false
) {
  const scale = highRes
    ? isLowEnd
      ? 1.25
      : isMobile
      ? 1.45
      : 2.0
    : isLowEnd
    ? 0.52
    : isMobile
    ? 0.62
    : 1.0;
  const W = 1280;
  const H = 840;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.scale(scale, scale);

  const isBrand = frame.theme === 'brand';

  if (isBrand) {
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0.0, '#9E1B1B');
    bgGrad.addColorStop(0.42, '#D12626');
    bgGrad.addColorStop(1.0, '#F96525');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Single batched dot-grid path (1 fill instead of ~400 per brand frame)
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    for (let gx = 40; gx < W - 20; gx += 48) {
      for (let gy = 40; gy < H - 20; gy += 48) {
        ctx.moveTo(gx + 2.1, gy);
        ctx.arc(gx, gy, 2.1, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    const spot = ctx.createRadialGradient(640, 0, 40, 640, 0, 760);
    spot.addColorStop(0, 'rgba(249, 101, 37, 0.08)');
    spot.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    const topBar = ctx.createLinearGradient(0, 0, W, 0);
    topBar.addColorStop(0, '#A61F1F');
    topBar.addColorStop(0.5, '#E32E2C');
    topBar.addColorStop(1, '#F96525');
    ctx.fillStyle = topBar;
    ctx.fillRect(0, 0, W, 18);
  }

  // Archival inner rule
  ctx.strokeStyle = isBrand ? 'rgba(255,255,255,0.24)' : 'rgba(20,17,18,0.09)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(28, 34, 1224, 772);

  // Eyebrow badge
  ctx.font = '700 21px Inter, system-ui, Arial, sans-serif';
  const eyebrowW = Math.min(840, ctx.measureText(frame.eyebrow).width + 52);
  ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.18)' : '#FFF4F0';
  drawRoundRect(ctx, 66, 70, eyebrowW, 48, 24);
  ctx.fill();

  ctx.fillStyle = isBrand ? '#FFFFFF' : '#C52323';
  ctx.fillText(frame.eyebrow, 92, 101);

  // Corner Wordmark
  ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.92)' : '#141112';
  ctx.font = '800 28px "Plus Jakarta Sans", Inter, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('UpScripts', 1212, 104);
  ctx.textAlign = 'left';

  // Main Title
  ctx.fillStyle = isBrand ? '#FFFFFF' : '#141112';
  ctx.font = '800 50px "Plus Jakarta Sans", Inter, Arial, sans-serif';
  const afterTitleY = drawWrappedText(ctx, frame.title, 66, 186, 1140, 58, 315);

  // Divider bar
  const divGrad = ctx.createLinearGradient(66, 0, 310, 0);
  if (isBrand) {
    divGrad.addColorStop(0, '#FFFFFF');
    divGrad.addColorStop(1, 'rgba(255,255,255,0.2)');
  } else {
    divGrad.addColorStop(0, '#A61F1F');
    divGrad.addColorStop(1, '#F96525');
  }
  ctx.fillStyle = divGrad;
  ctx.fillRect(66, afterTitleY + 2, 200, 5.5);

  // Main Body Text
  ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.95)' : '#3F3A37';
  ctx.font = '500 26px Inter, system-ui, Arial, sans-serif';
  const afterBodyY = drawWrappedText(
    ctx,
    frame.body,
    66,
    afterTitleY + 48,
    1140,
    37,
    545
  );

  // Extra Detail Box (especially crisp and informative when zoomed straight into the panel!)
  if (frame.detailNote && afterBodyY < 575) {
    const noteY = Math.max(afterBodyY + 8, 530);
    ctx.fillStyle = isBrand ? 'rgba(0,0,0,0.16)' : '#FAF7F5';
    drawRoundRect(ctx, 66, noteY, 1146, 94, 14);
    ctx.fill();

    ctx.strokeStyle = isBrand ? 'rgba(255,255,255,0.22)' : 'rgba(227,46,44,0.15)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.94)' : '#57534E';
    ctx.font = '600 21px Inter, system-ui, Arial, sans-serif';
    drawWrappedText(ctx, frame.detailNote, 88, noteY + 36, 1100, 30, noteY + 80);
  }

  // Bottom Highlight Pills
  const pills = (frame.highlights || []).filter(Boolean).slice(0, 3);
  let px = 66;
  const py = 656;
  ctx.font = '700 21px Inter, system-ui, Arial, sans-serif';
  for (const label of pills) {
    const tw = ctx.measureText(label).width;
    const pw = Math.min(360, tw + 42);
    if (px + pw > 1215) break;
    ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.17)' : '#F8F5F4';
    drawRoundRect(ctx, px, py, pw, 48, 24);
    ctx.fill();

    ctx.strokeStyle = isBrand ? 'rgba(255,255,255,0.34)' : 'rgba(227,46,44,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isBrand ? '#FFFFFF' : '#A61F1F';
    ctx.fillText(label, px + 21, py + 31);
    px += pw + 16;
  }

  // Bottom Architectural Strip inside the Frame
  ctx.fillStyle = isBrand ? '#FFFFFF' : '#141112';
  drawRoundRect(ctx, 66, 728, 1146, 58, 14);
  ctx.fill();

  ctx.fillStyle = isBrand ? '#A61F1F' : '#FFFFFF';
  ctx.font = '700 23px Inter, system-ui, Arial, sans-serif';
  ctx.fillText(`✦  ${frame.ctaLabel}`, 94, 765);

  ctx.textAlign = 'right';
  ctx.fillStyle = isBrand ? '#E32E2C' : '#F96525';
  ctx.font = '700 20px monospace';
  const isActionable = ['hero', 'console', 'service', 'portfolio', 'internships', 'about', 'contact'].includes(frame.kind);
  ctx.fillText(
    highRes
      ? isActionable
        ? 'CLICK THIS BAR →'
        : 'ESC TO EXIT'
      : 'CLICK TO ZOOM IN →',
    1184,
    764
  );
  ctx.textAlign = 'left';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = highRes ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = !highRes;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Overhead hanging architectural room signboard texture.
 */
export function createRoomSignTexture(
  roomNum,
  title,
  subtitle,
  maxAnisotropy = 8,
  isMobile = false,
  isLowEnd = false
) {
  const scale = isLowEnd ? 0.58 : isMobile ? 0.72 : 1.0;
  const c = document.createElement('canvas');
  c.width = Math.round(1024 * scale);
  c.height = Math.round(220 * scale);
  const ctx = c.getContext('2d', { alpha: false });
  ctx.scale(scale, scale);

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 1024, 220);

  const barGrad = ctx.createLinearGradient(0, 0, 0, 220);
  barGrad.addColorStop(0, '#A61F1F');
  barGrad.addColorStop(1, '#F96525');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, 26, 220);
  ctx.fillRect(0, 210, 1024, 10);

  ctx.fillStyle = '#C52323';
  ctx.font = '700 30px Inter, Arial, sans-serif';
  ctx.fillText(roomNum.toUpperCase(), 62, 68);

  ctx.fillStyle = '#141112';
  ctx.font = '800 60px "Plus Jakarta Sans", Inter, Arial, sans-serif';
  ctx.fillText(title, 62, 142);

  ctx.fillStyle = '#57534E';
  ctx.font = '600 27px Inter, Arial, sans-serif';
  ctx.fillText(subtitle, 62, 186);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Backlit architectural 3D channel-letter textures ("WELCOME TO UPSCRIPTS") mounted
 * directly on the white header beam above the glass entrance doors — zero boxes or frames.
 * Returns separate transparent glow/depth layer + crisp white front face layer for true 3D lift.
 */
export function createEntranceDoorSignTextures(
  maxAnisotropy = 8,
  isMobile = false,
  isLowEnd = false
) {
  const scale = isLowEnd ? 0.8 : isMobile ? 1.0 : 1.45;
  const W = 2048;
  const H = 340;
  const text = 'WELCOME TO UPSCRIPTS';
  // Tighter horizontal tracking/size on narrow mobile so full text fits portrait viewports
  const fontSpec = isMobile
    ? '800 94px "Plus Jakarta Sans", Inter, Arial, sans-serif'
    : '800 124px "Plus Jakarta Sans", Inter, Arial, sans-serif';
  const maxTextW = isMobile ? 1240 : 1860;
  const cy = H * 0.52;

  const makeTex = (mode) => {
    const c = document.createElement('canvas');
    c.width = Math.round(W * scale);
    c.height = Math.round(H * scale);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.scale(scale, scale);
    ctx.font = fontSpec;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (mode === 'halo') {
      // Soft multi-pass red-orange backlit neon aura + subtle 3D depth rim behind letters
      ctx.save();
      ctx.shadowColor = 'rgba(227, 46, 44, 0.72)';
      ctx.shadowBlur = 34;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = 'rgba(249, 101, 37, 0.58)';
      ctx.fillText(text, W / 2, cy, maxTextW);

      ctx.shadowColor = 'rgba(249, 101, 37, 0.82)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#E8442C';
      ctx.fillText(text, W / 2, cy + 2, maxTextW);
      ctx.restore();
    } else {
      // Crisp bright-white raised front channel-letter faces with fine warm edge definition
      ctx.save();
      ctx.shadowColor = 'rgba(227, 46, 44, 0.42)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      ctx.strokeStyle = 'rgba(236, 76, 49, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeText(text, W / 2, cy, maxTextW);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(text, W / 2, cy, maxTextW);
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  };

  return {
    haloTex: makeTex('halo'),
    faceTex: makeTex('face'),
  };
}
