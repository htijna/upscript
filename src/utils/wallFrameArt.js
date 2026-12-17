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
export const OFFICE_ROOMS = [
  { id: 'home', label: 'Home', roomName: 'Reception Lobby', cameraZ: 9.2 },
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
    highlights: ['Web • Net • Cyber', 'Thrissur, Kerala', 'Apply / Inquire'],
    ctaLabel: 'Open Quick Actions',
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
    highlights: ['Production-Grade', 'Thrissur Engineers', 'Click to Request'],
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
    body: proj.summary,
    highlights: [proj.impact, proj.stack[0], proj.stack[1]],
    ctaLabel: 'Open Full Case Study',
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
    highlights: ['01 Apply', '02 Real Projects', '03 Certificate'],
    ctaLabel: 'View Tracks & Apply',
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
    body: `Batch: ${SITE_CONFIG.batchDates}\n${INTERNSHIP_STEPS.map(
      (s) => `${s.step}. ${s.title} — ${s.description}`
    ).join('\n')}`,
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
    highlights: ['Thrissur, Kerala', 'IT Services + Talent', 'Zero-Bloat Stack'],
    ctaLabel: 'Read Full Overview',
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
    highlights: VALUE_PILLARS.map((p) => p.metric),
    ctaLabel: 'Inspect Pillars',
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
    highlights: ['Thrissur, Kerala', 'Direct Engineers', 'Fast Response'],
    ctaLabel: 'Open Contact Form',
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
    body: 'Tap or click this wall frame to open our interactive Contact Form.\n\nChoose from all 6 IT Services, Internship Application, or General Inquiry—and send your requirements directly to our Thrissur team.',
    highlights: ['All 6 IT Services', 'Internship Form', 'Instant Reply'],
    ctaLabel: 'Tap to Open Form →',
    kind: 'contact',
    theme: 'brand',
  },
];

/**
 * Cross-browser rounded rectangle helper (works on all iOS/Android WebViews, no roundRect dependency).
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
 * Safe word-wrapping helper with hard vertical ceiling (`maxY`) so text NEVER overlaps bottom pills.
 */
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxY) {
  const paragraphs = text.split('\n');
  let cursorY = y;

  for (const para of paragraphs) {
    if (!para.trim()) {
      cursorY += lineHeight * 0.4;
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
 * Renders a razor-sharp gallery poster CanvasTexture scaled cleanly for mobile VRAM or desktop HiDPI.
 */
export function createWallFrameTexture(frame, maxAnisotropy = 8, isMobile = false) {
  const scale = isMobile ? 0.68 : 1;
  const W = 1280;
  const H = 840;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  const isBrand = frame.theme === 'brand';

  if (isBrand) {
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0.0, '#9E1B1B');
    bgGrad.addColorStop(0.42, '#D12626');
    bgGrad.addColorStop(1.0, '#F96525');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    for (let gx = 40; gx < W - 20; gx += 48) {
      for (let gy = 40; gy < H - 20; gy += 48) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    const spot = ctx.createRadialGradient(640, 0, 40, 640, 0, 760);
    spot.addColorStop(0, 'rgba(249, 101, 37, 0.085)');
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

  // Archival frame rule
  ctx.strokeStyle = isBrand ? 'rgba(255,255,255,0.24)' : 'rgba(20,17,18,0.08)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 34, 1224, 772);

  // Eyebrow badge (sized dynamically to fit cleanly)
  ctx.font = '700 22px Inter, system-ui, Arial, sans-serif';
  const eyebrowW = Math.min(820, ctx.measureText(frame.eyebrow).width + 52);
  ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.18)' : '#FFF4F0';
  drawRoundRect(ctx, 68, 74, eyebrowW, 50, 25);
  ctx.fill();

  ctx.fillStyle = isBrand ? '#FFFFFF' : '#C52323';
  ctx.fillText(frame.eyebrow, 94, 107);

  // Corner Wordmark
  ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.9)' : '#141112';
  ctx.font = '800 28px "Plus Jakarta Sans", Inter, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('UpScripts', 1210, 108);
  ctx.textAlign = 'left';

  // Main Title
  ctx.fillStyle = isBrand ? '#FFFFFF' : '#141112';
  ctx.font = '800 54px "Plus Jakarta Sans", Inter, Arial, sans-serif';
  const afterTitleY = drawWrappedText(ctx, frame.title, 68, 198, 1135, 64, 340);

  // Divider bar
  const divGrad = ctx.createLinearGradient(68, 0, 320, 0);
  if (isBrand) {
    divGrad.addColorStop(0, '#FFFFFF');
    divGrad.addColorStop(1, 'rgba(255,255,255,0.2)');
  } else {
    divGrad.addColorStop(0, '#A61F1F');
    divGrad.addColorStop(1, '#F96525');
  }
  ctx.fillStyle = divGrad;
  ctx.fillRect(68, afterTitleY + 2, 210, 6);

  // Body text (strictly clamped above bottom pills at y=612 so zero overlap ever happens!)
  ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.94)' : '#44403C';
  ctx.font = '500 29px Inter, system-ui, Arial, sans-serif';
  drawWrappedText(ctx, frame.body, 68, afterTitleY + 56, 1135, 42, 610);

  // Bottom Highlight Pills (guaranteed non-overlapping within width)
  const pills = (frame.highlights || []).filter(Boolean).slice(0, 3);
  let px = 68;
  const py = 656;
  ctx.font = '700 21px Inter, system-ui, Arial, sans-serif';
  for (const label of pills) {
    const tw = ctx.measureText(label).width;
    const pw = Math.min(360, tw + 42);
    if (px + pw > 1215) break;
    ctx.fillStyle = isBrand ? 'rgba(255,255,255,0.16)' : '#F8F5F4';
    drawRoundRect(ctx, px, py, pw, 48, 24);
    ctx.fill();

    ctx.strokeStyle = isBrand ? 'rgba(255,255,255,0.32)' : 'rgba(227,46,44,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = isBrand ? '#FFFFFF' : '#A61F1F';
    ctx.fillText(label, px + 21, py + 31);
    px += pw + 16;
  }

  // Interactive Footer Action Bar
  ctx.fillStyle = isBrand ? '#FFFFFF' : '#141112';
  drawRoundRect(ctx, 68, 728, 1144, 58, 14);
  ctx.fill();

  ctx.fillStyle = isBrand ? '#A61F1F' : '#FFFFFF';
  ctx.font = '700 24px Inter, system-ui, Arial, sans-serif';
  ctx.fillText(`✦  ${frame.ctaLabel}`, 98, 765);

  ctx.textAlign = 'right';
  ctx.fillStyle = isBrand ? '#E32E2C' : '#F96525';
  ctx.font = '700 20px monospace';
  ctx.fillText('TAP / CLICK FRAME →', 1184, 764);
  ctx.textAlign = 'left';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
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
  isMobile = false
) {
  const scale = isMobile ? 0.7 : 1;
  const c = document.createElement('canvas');
  c.width = Math.round(1024 * scale);
  c.height = Math.round(220 * scale);
  const ctx = c.getContext('2d');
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
