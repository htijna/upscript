import * as THREE from 'three';

/**
 * Deterministic PRNG so every placed plant looks naturally unique and non-mirrored
 * across reloads without flicker or runtime randomness surprises.
 */
function createRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Lightweight indexed BufferGeometry merger (avoids pulling in three/examples helpers).
 * Disposes every source geometry once copied so zero temporary GPU/CPU buffers linger.
 */
export function mergeIndexedGeometries(geos) {
  if (!geos || geos.length === 0) return null;
  if (geos.length === 1) return geos[0];

  let totalVerts = 0;
  let totalIndices = 0;
  let hasUv = true;

  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    const pos = g.attributes.position;
    if (!pos) continue;
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) hasUv = false;
    totalVerts += pos.count;
    totalIndices += g.index ? g.index.count : pos.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = hasUv ? new Float32Array(totalVerts * 2) : null;
  const indices =
    totalVerts > 65535 ? new Uint32Array(totalIndices) : new Uint16Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  for (let i = 0; i < geos.length; i++) {
    const g = geos[i];
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    if (!pos) continue;

    positions.set(pos.array, vOffset * 3);
    normals.set(norm.array, vOffset * 3);
    if (uvs && g.attributes.uv) {
      uvs.set(g.attributes.uv.array, vOffset * 2);
    }

    if (g.index) {
      const idxArr = g.index.array;
      for (let k = 0; k < idxArr.length; k++) {
        indices[iOffset + k] = idxArr[k] + vOffset;
      }
      iOffset += idxArr.length;
    } else {
      for (let k = 0; k < pos.count; k++) {
        indices[iOffset + k] = vOffset + k;
      }
      iOffset += pos.count;
    }

    vOffset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (uvs) merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Disposes a Three.js texture and immediately releases offscreen HTMLCanvasElement
 * backing memory (prevents mobile WebKit/iOS Safari canvas memory limit crashes).
 */
export function disposeTexture(tex) {
  if (!tex) return;
  const img = tex.image;
  tex.dispose();
  if (typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement) {
    img.width = 0;
    img.height = 0;
  }
}

/**
 * Builds an organically arched, cupped leaf geometry pivoted at its stem base (0, 0, 0)
 * extending outward along +Z. Compatible with `rotation.order = 'YXZ'` where
 * `rotation.y = azimuth` points radially outward and negative `rotation.x` pitches upward.
 */
function createCurvedLeafGeo({
  width,
  length,
  segX = 4,
  segY = 6,
  lift = 0.08,
  droop = 0.22,
  droopPow = 2.0,
  cup = 0.03,
  ruffle = 0,
  twist = 0,
}) {
  const geo = new THREE.PlaneGeometry(width, length, segX, segY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = (y + length * 0.5) / length;
    const s = x / (width * 0.5);

    let nx = x;
    let ny =
      Math.sin(t * Math.PI * 0.82) * lift -
      Math.pow(t, droopPow) * droop +
      s * s * cup * (0.35 + 0.65 * Math.sin(t * Math.PI));

    if (ruffle > 0) {
      ny += Math.sin(t * Math.PI * 5.0) * Math.abs(s) * ruffle * Math.sin(t * Math.PI);
    }

    if (twist !== 0) {
      const ang = t * twist;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const rx = nx * ca - ny * sa;
      const ry = nx * sa + ny * ca;
      nx = rx;
      ny = ry;
    }

    pos.setXYZ(i, nx, ny, t * length);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeCanvasTexture(width, height, drawFn, activeTextures, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: opts.opaque ? false : true });
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (opts.anisotropy) tex.anisotropy = opts.anisotropy;
  if (opts.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  activeTextures.add(tex);
  return tex;
}

function drawMonsteraLeaf(ctx, w, h) {
  ctx.save();
  ctx.strokeStyle = '#2d5e36';
  ctx.lineWidth = w * 0.045;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h);
  ctx.lineTo(w * 0.5, h * 0.88);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.93);
  ctx.bezierCurveTo(w * 0.22, h * 0.99, w * 0.04, h * 0.72, w * 0.09, h * 0.44);
  ctx.bezierCurveTo(w * 0.14, h * 0.2, w * 0.34, h * 0.08, w * 0.5, h * 0.03);
  ctx.bezierCurveTo(w * 0.66, h * 0.08, w * 0.86, h * 0.2, w * 0.91, h * 0.44);
  ctx.bezierCurveTo(w * 0.96, h * 0.72, w * 0.78, h * 0.99, w * 0.5, h * 0.93);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0.0, '#184a2d');
  grad.addColorStop(0.45, '#256c42');
  grad.addColorStop(0.85, '#358853');
  grad.addColorStop(1.0, '#459c62');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.clip();
  ctx.strokeStyle = 'rgba(130, 198, 128, 0.72)';
  ctx.lineWidth = w * 0.02;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.92);
  ctx.lineTo(w * 0.5, h * 0.09);
  ctx.stroke();

  ctx.lineWidth = w * 0.011;
  ctx.strokeStyle = 'rgba(142, 206, 136, 0.48)';
  [0.76, 0.62, 0.48, 0.34, 0.22].forEach((vy, i) => {
    const spread = (0.39 - i * 0.055) * w;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * vy);
      ctx.quadraticCurveTo(
        w * 0.5 + side * spread * 0.55,
        h * (vy - 0.05),
        w * 0.5 + side * spread,
        h * (vy - 0.01)
      );
      ctx.stroke();
    });
  });

  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  [
    { side: -1, y: 0.68, innerX: 0.28, thick: 0.032 },
    { side: -1, y: 0.52, innerX: 0.27, thick: 0.036 },
    { side: -1, y: 0.37, innerX: 0.32, thick: 0.028 },
    { side: 1, y: 0.71, innerX: 0.72, thick: 0.032 },
    { side: 1, y: 0.55, innerX: 0.73, thick: 0.036 },
    { side: 1, y: 0.39, innerX: 0.68, thick: 0.028 },
  ].forEach((sp) => {
    const outerX = sp.side < 0 ? -0.02 * w : 1.02 * w;
    const inX = sp.innerX * w;
    const y = sp.y * h;
    const th = sp.thick * h;
    ctx.beginPath();
    ctx.moveTo(outerX, y - th * 0.85);
    ctx.quadraticCurveTo((outerX + inX) * 0.5, y - th * 0.45, inX, y + th * 0.15);
    ctx.quadraticCurveTo(inX - sp.side * w * 0.02, y + th * 0.7, inX + sp.side * w * 0.02, y + th * 0.55);
    ctx.quadraticCurveTo((outerX + inX) * 0.5, y + th * 0.55, outerX, y + th * 0.65);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

function drawFiddleLeaf(ctx, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.97);
  ctx.bezierCurveTo(w * 0.33, h * 0.92, w * 0.22, h * 0.78, w * 0.26, h * 0.62);
  ctx.bezierCurveTo(w * 0.29, h * 0.52, w * 0.12, h * 0.4, w * 0.14, h * 0.24);
  ctx.bezierCurveTo(w * 0.17, h * 0.09, w * 0.35, h * 0.03, w * 0.5, h * 0.04);
  ctx.bezierCurveTo(w * 0.65, h * 0.03, w * 0.83, h * 0.09, w * 0.86, h * 0.24);
  ctx.bezierCurveTo(w * 0.88, h * 0.4, w * 0.71, h * 0.52, w * 0.74, h * 0.62);
  ctx.bezierCurveTo(w * 0.78, h * 0.78, w * 0.67, h * 0.92, w * 0.5, h * 0.97);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0.0, '#163f26');
  grad.addColorStop(0.45, '#215936');
  grad.addColorStop(0.85, '#2f7246');
  grad.addColorStop(1.0, '#3e8454');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.clip();
  const shade = ctx.createRadialGradient(w * 0.5, h * 0.35, w * 0.05, w * 0.5, h * 0.45, w * 0.55);
  shade.addColorStop(0, 'rgba(130, 190, 118, 0.14)');
  shade.addColorStop(1, 'rgba(10, 32, 18, 0.22)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(176, 212, 146, 0.78)';
  ctx.lineWidth = w * 0.022;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.96);
  ctx.lineTo(w * 0.5, h * 0.09);
  ctx.stroke();

  ctx.lineWidth = w * 0.011;
  ctx.strokeStyle = 'rgba(176, 212, 146, 0.48)';
  [0.82, 0.7, 0.57, 0.44, 0.31, 0.19].forEach((vy, i) => {
    const reach = (i >= 3 ? 0.34 : 0.24) * w;
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * vy);
      ctx.quadraticCurveTo(
        w * 0.5 + side * reach * 0.6,
        h * (vy - 0.03),
        w * 0.5 + side * reach,
        h * (vy - 0.09)
      );
      ctx.stroke();
    });
  });
  ctx.restore();
}

function drawSnakeBlade(ctx, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.28, h);
  ctx.quadraticCurveTo(w * 0.06, h * 0.45, w * 0.5, h * 0.02);
  ctx.quadraticCurveTo(w * 0.94, h * 0.45, w * 0.72, h);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0.0, '#1e4a34');
  grad.addColorStop(0.55, '#2f6c4e');
  grad.addColorStop(1.0, '#448763');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.clip();
  for (let y = h * 0.08; y < h * 0.96; y += h * 0.048) {
    ctx.fillStyle = 'rgba(148, 192, 158, 0.36)';
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(w * 0.25, y - h * 0.02, w * 0.5, y + h * 0.012);
    ctx.quadraticCurveTo(w * 0.75, y + h * 0.03, w, y - h * 0.008);
    ctx.lineTo(w, y + h * 0.022);
    ctx.quadraticCurveTo(w * 0.75, y + h * 0.028, w * 0.5, y + h * 0.02);
    ctx.quadraticCurveTo(w * 0.25, y + h * 0.012, 0, y + h * 0.022);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = '#c8d66b';
  ctx.lineWidth = w * 0.13;
  ctx.beginPath();
  ctx.moveTo(w * 0.28, h);
  ctx.quadraticCurveTo(w * 0.06, h * 0.45, w * 0.5, h * 0.02);
  ctx.quadraticCurveTo(w * 0.94, h * 0.45, w * 0.72, h);
  ctx.stroke();
  ctx.restore();
}

function drawPalmFrond(ctx, w, h) {
  ctx.save();
  const stemGrad = ctx.createLinearGradient(0, h, 0, 0);
  stemGrad.addColorStop(0, '#3e6e35');
  stemGrad.addColorStop(1, '#79b360');
  ctx.strokeStyle = stemGrad;
  ctx.lineWidth = w * 0.026;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.99);
  ctx.lineTo(w * 0.5, h * 0.05);
  ctx.stroke();

  const pairs = 20;
  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1);
    const baseY = h * (0.94 - t * 0.86);
    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI);
    const len = w * (0.1 + envelope * 0.39);
    const bladeW = h * (0.012 + envelope * 0.008);
    const rise = h * (0.03 + t * 0.055);
    ctx.fillStyle = `rgb(${Math.round(42 + t * 38)}, ${Math.round(108 + t * 48)}, ${Math.round(58 + t * 28)})`;

    [-1, 1].forEach((side) => {
      const tipX = w * 0.5 + side * len;
      const tipY = baseY - rise;
      const midX = w * 0.5 + side * len * 0.55;
      const midY = baseY - rise * 0.68;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, baseY + bladeW * 0.45);
      ctx.quadraticCurveTo(midX, midY + bladeW * 0.65, tipX, tipY);
      ctx.quadraticCurveTo(midX, midY - bladeW * 0.65, w * 0.5, baseY - bladeW * 0.45);
      ctx.closePath();
      ctx.fill();
    });
  }
  ctx.restore();
}

function drawBirdLeaf(ctx, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.98);
  ctx.bezierCurveTo(w * 0.14, h * 0.92, w * 0.08, h * 0.58, w * 0.12, h * 0.28);
  ctx.bezierCurveTo(w * 0.16, h * 0.11, w * 0.34, h * 0.03, w * 0.5, h * 0.02);
  ctx.bezierCurveTo(w * 0.66, h * 0.03, w * 0.84, h * 0.11, w * 0.88, h * 0.28);
  ctx.bezierCurveTo(w * 0.92, h * 0.58, w * 0.86, h * 0.92, w * 0.5, h * 0.98);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0.0, '#1a5232');
  grad.addColorStop(0.5, '#2b7648');
  grad.addColorStop(1.0, '#3e925b');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.clip();
  ctx.strokeStyle = 'rgba(170, 224, 158, 0.2)';
  ctx.lineWidth = Math.max(1, w * 0.006);
  ctx.beginPath();
  const step = Math.max(5, Math.round(h * 0.02));
  for (let y = h * 0.1; y < h * 0.92; y += step) {
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(w * 0.06, y - step * 1.4);
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(w * 0.94, y - step * 1.4);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(194, 232, 162, 0.85)';
  ctx.lineWidth = w * 0.032;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.98);
  ctx.lineTo(w * 0.5, h * 0.06);
  ctx.stroke();

  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  [
    { side: -1, y: 0.44, reach: 0.28 },
    { side: 1, y: 0.63, reach: 0.7 },
  ].forEach((n) => {
    const ox = n.side < 0 ? 0 : w;
    const ix = n.reach * w;
    const y = n.y * h;
    ctx.beginPath();
    ctx.moveTo(ox, y - h * 0.013);
    ctx.lineTo(ix, y + h * 0.015);
    ctx.lineTo(ox, y + h * 0.011);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

function drawRubberLeaf(ctx, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.97);
  ctx.bezierCurveTo(w * 0.18, h * 0.86, w * 0.1, h * 0.46, w * 0.22, h * 0.2);
  ctx.bezierCurveTo(w * 0.3, h * 0.07, w * 0.44, h * 0.04, w * 0.5, h * 0.02);
  ctx.bezierCurveTo(w * 0.56, h * 0.04, w * 0.7, h * 0.07, w * 0.78, h * 0.2);
  ctx.bezierCurveTo(w * 0.9, h * 0.46, w * 0.82, h * 0.86, w * 0.5, h * 0.97);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0.0, '#173828');
  grad.addColorStop(0.55, '#214f38');
  grad.addColorStop(1.0, '#2c6648');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.clip();
  ctx.strokeStyle = 'rgba(130, 40, 42, 0.28)';
  ctx.lineWidth = w * 0.06;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(176, 62, 54, 0.88)';
  ctx.lineWidth = w * 0.026;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.96);
  ctx.lineTo(w * 0.5, h * 0.09);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(148, 186, 152, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  const step = Math.max(8, Math.round(h * 0.045));
  for (let y = h * 0.16; y < h * 0.88; y += step) {
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(w * 0.14, y - step * 0.45);
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(w * 0.86, y - step * 0.45);
  }
  ctx.stroke();
  ctx.restore();
}

function makeLathePot(rBot, rMid, rTop, height, midFrac, segs) {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(rBot, 0),
    new THREE.Vector2(rBot + (rMid - rBot) * 0.55, height * midFrac * 0.45),
    new THREE.Vector2(rMid, height * midFrac),
    new THREE.Vector2(rTop, height - 0.022),
    new THREE.Vector2(rTop + 0.011, height - 0.006),
    new THREE.Vector2(rTop + 0.004, height),
    new THREE.Vector2(rTop - 0.018, height),
    new THREE.Vector2(rTop - 0.024, height - 0.06),
  ];
  const geo = new THREE.LatheGeometry(pts, segs);
  geo.computeVertexNormals();
  return geo;
}

function makeCurvedStemGeo(points, rBottom, rTop, tubSegs = 6, radSegs = 5) {
  const curve = new THREE.CatmullRomCurve3(points);
  const avgR = (rBottom + rTop) * 0.5 || 0.008;
  const geo = new THREE.TubeGeometry(curve, tubSegs, avgR, radSegs, false);
  const pos = geo.attributes.position;
  const center = new THREE.Vector3();
  const ring = radSegs + 1;
  for (let i = 0; i <= tubSegs; i++) {
    const t = i / tubSegs;
    const scale = (rBottom + (rTop - rBottom) * t) / avgR;
    curve.getPointAt(t, center);
    for (let j = 0; j < ring; j++) {
      const idx = i * ring + j;
      if (idx < pos.count) {
        pos.setXYZ(
          idx,
          center.x + (pos.getX(idx) - center.x) * scale,
          center.y + (pos.getY(idx) - center.y) * scale,
          center.z + (pos.getZ(idx) - center.z) * scale
        );
      }
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function buildInstancedBatch(geo, mat, matrices, boundCenterY, boundRadius) {
  if (!matrices.length) return null;
  const inst = new THREE.InstancedMesh(geo, mat, matrices.length);
  for (let i = 0; i < matrices.length; i++) {
    inst.setMatrixAt(i, matrices[i]);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, boundCenterY, 0), boundRadius);
  inst.frustumCulled = true;
  return inst;
}

/**
 * Creates a factory sharing all procedural botanical textures, leaf geometries,
 * and sculptural ceramic planter meshes across every placed indoor office plant.
 * Batches leaves into InstancedMesh and merges stems into 1 mesh per plant to keep
 * WebGL draw calls minimal on mobile GPUs.
 */
export function createOfficePlantFactory({
  maxAniso,
  isMobile,
  isLowEnd = false,
  activeTextures,
  brandGlossMat,
}) {
  const potSegs = isLowEnd ? 16 : isMobile ? 20 : 28;
  const aniso = Math.min(maxAniso || 4, isLowEnd ? 1 : isMobile ? 2 : 6);
  const sq = isLowEnd ? 128 : 256;
  const tallW = isLowEnd ? 128 : 192;
  const tallH = isLowEnd ? 256 : 384;
  const tubSegs = isLowEnd ? 5 : 6;
  const radSegs = isLowEnd ? 4 : 5;

  const monsteraTex = makeCanvasTexture(sq, sq, drawMonsteraLeaf, activeTextures, { anisotropy: aniso });
  const fiddleTex = makeCanvasTexture(sq, sq, drawFiddleLeaf, activeTextures, { anisotropy: aniso });
  const snakeTex = makeCanvasTexture(isLowEnd ? 96 : 128, 256, drawSnakeBlade, activeTextures, { anisotropy: aniso });
  const palmTex = makeCanvasTexture(sq, tallH, drawPalmFrond, activeTextures, { anisotropy: aniso });
  const birdTex = makeCanvasTexture(tallW, tallH, drawBirdLeaf, activeTextures, { anisotropy: aniso });
  const rubberTex = makeCanvasTexture(tallW, sq, drawRubberLeaf, activeTextures, { anisotropy: aniso });

  const soilTex = makeCanvasTexture(
    64,
    64,
    (ctx, w, h) => {
      const rng = createRng(901);
      ctx.fillStyle = '#3b2b20';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 180; i++) {
        const shade = Math.round(38 + rng() * 38);
        ctx.fillStyle = `rgb(${shade + 16}, ${shade + 4}, ${shade - 6})`;
        ctx.fillRect(rng() * w, rng() * h, 1.5 + rng() * 2.5, 1.5 + rng() * 2.5);
      }
    },
    activeTextures,
    { opaque: true }
  );

  const barkTex = makeCanvasTexture(
    64,
    64,
    (ctx, w, h) => {
      const rng = createRng(404);
      ctx.fillStyle = '#6b5342';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 4) {
        ctx.fillStyle = rng() > 0.5 ? 'rgba(54, 38, 28, 0.35)' : 'rgba(138, 112, 92, 0.25)';
        ctx.fillRect(x, 0, 1.5 + rng() * 2, h);
      }
    },
    activeTextures,
    { repeat: [1, 3], opaque: true }
  );

  const fluteTex = makeCanvasTexture(
    128,
    32,
    (ctx, w, h) => {
      for (let x = 0; x < w; x += 8) {
        const g = ctx.createLinearGradient(x, 0, x + 8, 0);
        g.addColorStop(0, '#ddd6d0');
        g.addColorStop(0.45, '#ffffff');
        g.addColorStop(1, '#ddd6d0');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, 8, h);
      }
    },
    activeTextures,
    { repeat: [3, 1], opaque: true }
  );

  const shadowTex = makeCanvasTexture(
    64,
    64,
    (ctx) => {
      const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 31);
      g.addColorStop(0, 'rgba(24, 18, 16, 0.34)');
      g.addColorStop(0.58, 'rgba(24, 18, 16, 0.14)');
      g.addColorStop(1, 'rgba(24, 18, 16, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    },
    activeTextures
  );

  const makeSurfaceMat = (params) =>
    isLowEnd
      ? new THREE.MeshLambertMaterial({ color: params.color, map: params.map })
      : new THREE.MeshStandardMaterial(params);

  const makeLeafMat = (map, roughness, color = 0xffffff) =>
    isLowEnd
      ? new THREE.MeshLambertMaterial({
          map,
          color,
          alphaTest: 0.42,
          side: THREE.DoubleSide,
        })
      : new THREE.MeshStandardMaterial({
          map,
          color,
          roughness,
          metalness: 0.02,
          alphaTest: 0.42,
          side: THREE.DoubleSide,
        });

  const mats = {
    monstera: makeLeafMat(monsteraTex, 0.34),
    monsteraYoung: makeLeafMat(monsteraTex, 0.38, 0xcff0b8),
    fiddle: makeLeafMat(fiddleTex, 0.36),
    snake: makeLeafMat(snakeTex, 0.42),
    palm: makeLeafMat(palmTex, 0.38),
    bird: makeLeafMat(birdTex, 0.3),
    rubber: makeLeafMat(rubberTex, 0.24),
    stemGreen: makeSurfaceMat({ color: 0x35683d, roughness: 0.6 }),
    caneOlive: makeSurfaceMat({ color: 0x5c7c48, roughness: 0.56 }),
    bark: makeSurfaceMat({ map: barkTex, roughness: 0.88 }),
    budCoral: makeSurfaceMat({ color: 0xc24034, roughness: 0.32 }),
    soil: makeSurfaceMat({ map: soilTex, roughness: 0.96 }),
    pebble: makeSurfaceMat({ color: 0xffffff, roughness: 0.7 }),
    potFluted: makeSurfaceMat({ map: fluteTex, roughness: 0.42, metalness: 0.02 }),
    potTerracotta: makeSurfaceMat({ color: 0xc86e4f, roughness: 0.7 }),
    potStone: makeSurfaceMat({ color: 0xe3dad2, roughness: 0.58 }),
    potSlate: makeSurfaceMat({ color: 0x35302f, roughness: 0.44, metalness: 0.08 }),
    standWood: makeSurfaceMat({ color: 0x4b382c, roughness: 0.58 }),
    potCollarWhite: makeSurfaceMat({ color: 0xf7f4f1, roughness: 0.35 }),
    shadow: new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  };

  const pebbleColorLight = new THREE.Color(0xdcd6d0);
  const pebbleColorWarm = new THREE.Color(0xb9b0a6);

  // Merge the 4-leg mid-century wooden plant stand once into a single shared geometry
  const standParts = [];
  const bar1 = new THREE.BoxGeometry(0.48, 0.022, 0.022);
  bar1.translate(0, 0.152, 0);
  standParts.push(bar1);
  const bar2 = new THREE.BoxGeometry(0.022, 0.022, 0.48);
  bar2.translate(0, 0.152, 0);
  standParts.push(bar2);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const leg = new THREE.CylinderGeometry(0.014, 0.01, 0.42, 7);
    leg.translate(Math.cos(a) * 0.235, 0.21, Math.sin(a) * 0.235);
    standParts.push(leg);
  }
  const standMergedGeo = mergeIndexedGeometries(standParts);

  const makePotSpec = (rBot, rMid, rTop, height, midFrac, liftY, collarOffset) => ({
    geo: makeLathePot(rBot, rMid, rTop, height, midFrac, potSegs),
    soilGeo: new THREE.CircleGeometry(rTop - 0.02, 16),
    collarGeo:
      collarOffset !== null
        ? new THREE.TorusGeometry(rTop + 0.005, 0.0085, 6, potSegs)
        : null,
    collarOffset,
    rTop,
    height,
    liftY,
  });

  const leafSegX = isLowEnd ? 3 : 4;
  const leafSegY = isLowEnd ? 4 : 6;
  const geos = {
    monstera: createCurvedLeafGeo({ width: 0.34, length: 0.38, segX: leafSegX, segY: leafSegY, lift: 0.04, droop: 0.14, cup: 0.025 }),
    fiddle: createCurvedLeafGeo({ width: 0.28, length: 0.38, segX: leafSegX, segY: leafSegY, lift: 0.05, droop: 0.11, cup: 0.032, ruffle: 0.016 }),
    snakeA: createCurvedLeafGeo({ width: 0.11, length: 0.64, segX: 2, segY: 6, lift: 0.02, droop: 0.08, cup: 0.014, twist: 0.22 }),
    snakeB: createCurvedLeafGeo({ width: 0.1, length: 0.64, segX: 2, segY: 6, lift: 0.015, droop: 0.06, cup: 0.012, twist: -0.2 }),
    palm: createCurvedLeafGeo({ width: 0.48, length: 0.92, segX: leafSegX, segY: isLowEnd ? 6 : 8, lift: 0.16, droop: 0.44, droopPow: 2.1, cup: -0.028 }),
    bird: createCurvedLeafGeo({ width: 0.28, length: 0.68, segX: leafSegX, segY: isLowEnd ? 5 : 7, lift: 0.08, droop: 0.26, droopPow: 2.0, cup: 0.026 }),
    rubber: createCurvedLeafGeo({ width: 0.21, length: 0.33, segX: leafSegX, segY: leafSegY, lift: 0.03, droop: 0.09, cup: 0.022 }),
    bud: new THREE.CylinderGeometry(0.002, 0.018, 0.12, 6),
    pebble: new THREE.IcosahedronGeometry(0.03, 0),
    shadow: new THREE.CircleGeometry(0.46, 18),
    standMerged: standMergedGeo,
    pots: {
      fluted: makePotSpec(0.2, 0.27, 0.28, 0.48, 0.58, 0, -0.032),
      terracottaStand: makePotSpec(0.18, 0.24, 0.24, 0.38, 0.52, 0.16, null),
      bowl: makePotSpec(0.18, 0.3, 0.27, 0.4, 0.52, 0, -0.032),
      tallSlate: makePotSpec(0.19, 0.25, 0.27, 0.58, 0.62, 0, -0.006),
    },
  };

  const dummy = new THREE.Object3D();
  const pushMatrix = (list, px, py, pz, rx, ry, rz, sx, sy = sx, sz = sx) => {
    dummy.position.set(px, py, pz);
    dummy.rotation.order = 'YXZ';
    dummy.rotation.set(rx, ry, rz);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    list.push(dummy.matrix.clone());
  };

  function buildPlanter(style, rng) {
    const spec = geos.pots[style] || geos.pots.fluted;
    const potGroup = new THREE.Group();

    const shadow = new THREE.Mesh(geos.shadow, mats.shadow);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.005;
    shadow.scale.setScalar(spec.rTop / 0.24);
    potGroup.add(shadow);

    const potMat =
      style === 'terracottaStand'
        ? mats.potTerracotta
        : style === 'bowl'
        ? mats.potStone
        : style === 'tallSlate'
        ? mats.potSlate
        : mats.potFluted;

    const potMesh = new THREE.Mesh(spec.geo, potMat);
    potMesh.position.y = spec.liftY;
    potGroup.add(potMesh);

    if (spec.collarGeo) {
      const collar = new THREE.Mesh(
        spec.collarGeo,
        style === 'fluted' ? brandGlossMat : mats.potCollarWhite
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.y = spec.liftY + spec.height + spec.collarOffset;
      potGroup.add(collar);
    } else if (style === 'terracottaStand') {
      potGroup.add(new THREE.Mesh(geos.standMerged, mats.standWood));
    }

    const soilY = spec.liftY + spec.height - 0.034;
    const soil = new THREE.Mesh(spec.soilGeo, mats.soil);
    soil.rotation.x = -Math.PI / 2;
    soil.position.y = soilY;
    potGroup.add(soil);

    // Single InstancedMesh for all river pebbles in this planter (1 draw call)
    const pebbleCount = isLowEnd ? 5 : isMobile ? 6 : 10;
    const pebInst = new THREE.InstancedMesh(geos.pebble, mats.pebble, pebbleCount);
    for (let i = 0; i < pebbleCount; i++) {
      const ang = rng() * Math.PI * 2;
      const rad = Math.sqrt(rng()) * (spec.rTop - 0.06);
      dummy.position.set(Math.cos(ang) * rad, soilY + 0.006, Math.sin(ang) * rad);
      dummy.rotation.set(rng() * 0.4, rng() * Math.PI, rng() * 0.4);
      dummy.scale.set(0.65 + rng() * 0.75, 0.36 + rng() * 0.25, 0.65 + rng() * 0.75);
      dummy.updateMatrix();
      pebInst.setMatrixAt(i, dummy.matrix);
      pebInst.setColorAt(i, i % 2 === 0 ? pebbleColorLight : pebbleColorWarm);
    }
    pebInst.instanceMatrix.needsUpdate = true;
    if (pebInst.instanceColor) pebInst.instanceColor.needsUpdate = true;
    pebInst.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, soilY, 0), spec.rTop);
    potGroup.add(pebInst);

    return { potGroup, soilY };
  }

  function addMonstera(canopy, rng) {
    const count = isLowEnd ? 7 : isMobile ? 9 : 13;
    const golden = 2.39996;
    const stems = [];
    const matureMats = [];
    const youngMats = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const ang = i * golden + (rng() - 0.5) * 0.35;
      const isYoung = i < (isLowEnd ? 2 : 3);
      const h = isYoung ? 0.24 + rng() * 0.14 : 0.38 + t * 0.44 + (rng() - 0.5) * 0.06;
      const reach = isYoung ? 0.1 + rng() * 0.08 : 0.18 + (1 - t * 0.45) * 0.22 + rng() * 0.05;
      const sx = Math.sin(ang);
      const cz = Math.cos(ang);

      stems.push(
        makeCurvedStemGeo(
          [
            new THREE.Vector3(sx * 0.03, 0, cz * 0.03),
            new THREE.Vector3(sx * reach * 0.42, h * 0.62, cz * reach * 0.42),
            new THREE.Vector3(sx * reach, h, cz * reach),
          ],
          0.011,
          0.0055,
          tubSegs,
          radSegs
        )
      );

      pushMatrix(
        isYoung ? youngMats : matureMats,
        sx * reach,
        h,
        cz * reach,
        isYoung ? -0.55 - rng() * 0.2 : -0.15 + (1 - t) * 0.35 + (rng() - 0.5) * 0.2,
        ang,
        (rng() - 0.5) * 0.28,
        isYoung ? 0.52 + rng() * 0.16 : 0.78 + rng() * 0.32
      );
    }
    const mergedStems = mergeIndexedGeometries(stems);
    if (mergedStems) canopy.add(new THREE.Mesh(mergedStems, mats.stemGreen));
    const mBatch = buildInstancedBatch(geos.monstera, mats.monstera, matureMats, 0.55, 1.0);
    const yBatch = buildInstancedBatch(geos.monstera, mats.monsteraYoung, youngMats, 0.35, 0.65);
    if (mBatch) canopy.add(mBatch);
    if (yBatch) canopy.add(yBatch);
  }

  function addFiddleLeafFig(canopy, rng) {
    const branches = [
      { ang: rng() * 6.28, forkY: 0.48, topY: 1.24, spread: 0.09, r: 0.022 },
      { ang: rng() * 6.28 + 2.1, forkY: 0.44, topY: 1.02, spread: 0.2, r: 0.014 },
      { ang: rng() * 6.28 + 4.2, forkY: 0.54, topY: 1.12, spread: 0.18, r: 0.013 },
    ];
    const barkGeos = [
      makeCurvedStemGeo(
        [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.02, 0.28, -0.01),
          new THREE.Vector3(-0.01, 0.56, 0.02),
        ],
        0.028,
        0.021,
        tubSegs,
        radSegs
      ),
    ];

    const leavesPerBranch = isLowEnd ? 4 : isMobile ? 6 : 8;
    const golden = 2.39996;
    const leafMats = [];
    branches.forEach((br, bi) => {
      const sx = Math.sin(br.ang);
      const cz = Math.cos(br.ang);
      const pts = [
        new THREE.Vector3(0, br.forkY, 0),
        new THREE.Vector3(sx * br.spread * 0.55, (br.forkY + br.topY) * 0.52, cz * br.spread * 0.55),
        new THREE.Vector3(sx * br.spread, br.topY, cz * br.spread),
      ];
      barkGeos.push(makeCurvedStemGeo(pts, br.r, 0.006, tubSegs, radSegs));
      const curve = new THREE.CatmullRomCurve3(pts);

      for (let i = 0; i < leavesPerBranch; i++) {
        const t = 0.25 + (i / (leavesPerBranch - 1)) * 0.75;
        const p = curve.getPointAt(t);
        const sc = 0.62 + (1 - Math.abs(t - 0.6)) * 0.38;
        pushMatrix(
          leafMats,
          p.x,
          p.y,
          p.z,
          -0.78 * t - 0.08 + (rng() - 0.5) * 0.22,
          bi * 1.9 + i * golden + (rng() - 0.5) * 0.3,
          (rng() - 0.5) * 0.22,
          sc
        );
      }
    });
    const mergedBark = mergeIndexedGeometries(barkGeos);
    if (mergedBark) canopy.add(new THREE.Mesh(mergedBark, mats.bark));
    const batch = buildInstancedBatch(geos.fiddle, mats.fiddle, leafMats, 0.9, 1.0);
    if (batch) canopy.add(batch);
  }

  function addSnakePlant(canopy, rng) {
    const count = isLowEnd ? 9 : isMobile ? 12 : 17;
    const golden = 2.39996;
    const matsA = [];
    const matsB = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const ang = i * golden + (rng() - 0.5) * 0.25;
      const rad = 0.02 + t * 0.14;
      pushMatrix(
        i % 2 === 0 ? matsA : matsB,
        Math.sin(ang) * rad,
        -0.01,
        Math.cos(ang) * rad,
        -Math.PI * 0.5 + 0.05 + t * 0.2 + (rng() - 0.5) * 0.08,
        ang + (rng() - 0.5) * 0.4,
        0,
        0.8 + rng() * 0.42,
        1,
        0.72 + (1 - t * 0.55) * 0.58 + rng() * 0.22
      );
    }
    const bA = buildInstancedBatch(geos.snakeA, mats.snake, matsA, 0.45, 0.72);
    const bB = buildInstancedBatch(geos.snakeB, mats.snake, matsB, 0.45, 0.72);
    if (bA) canopy.add(bA);
    if (bB) canopy.add(bB);
  }

  function addArecaPalm(canopy, rng) {
    const caneGeos = [];
    const caneCount = isLowEnd ? 3 : isMobile ? 4 : 6;
    for (let c = 0; c < caneCount; c++) {
      const ang = (c / caneCount) * Math.PI * 2 + rng() * 0.4;
      const ch = 0.28 + rng() * 0.22;
      const caneGeo = new THREE.CylinderGeometry(0.013, 0.02, ch, radSegs);
      caneGeo.rotateX(Math.cos(ang) * 0.16);
      caneGeo.rotateZ(-Math.sin(ang) * 0.16);
      caneGeo.translate(Math.sin(ang) * 0.05, ch * 0.48, Math.cos(ang) * 0.05);
      caneGeos.push(caneGeo);
    }

    const frondCount = isLowEnd ? 8 : isMobile ? 11 : 15;
    const golden = 2.39996;
    const frondMats = [];
    for (let i = 0; i < frondCount; i++) {
      const t = i / (frondCount - 1);
      const ang = i * golden + (rng() - 0.5) * 0.28;
      const sx = Math.sin(ang);
      const cz = Math.cos(ang);
      const stemH = 0.26 + t * 0.34;
      const stemR = 0.06 + (1 - t) * 0.12;

      caneGeos.push(
        makeCurvedStemGeo(
          [
            new THREE.Vector3(sx * 0.025, 0.05, cz * 0.025),
            new THREE.Vector3(sx * stemR, stemH, cz * stemR),
          ],
          0.0085,
          0.0045,
          3,
          radSegs
        )
      );

      pushMatrix(
        frondMats,
        sx * stemR,
        stemH,
        cz * stemR,
        -0.35 - t * 0.62 + (rng() - 0.5) * 0.14,
        ang,
        (rng() - 0.5) * 0.2,
        0.68 + rng() * 0.24
      );
    }
    const mergedCanes = mergeIndexedGeometries(caneGeos);
    if (mergedCanes) canopy.add(new THREE.Mesh(mergedCanes, mats.caneOlive));
    const batch = buildInstancedBatch(geos.palm, mats.palm, frondMats, 0.72, 1.35);
    if (batch) canopy.add(batch);
  }

  function addBirdOfParadise(canopy, rng) {
    const count = isLowEnd ? 6 : isMobile ? 8 : 11;
    const golden = 2.39996;
    const stems = [];
    const leafMats = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const ang = i * golden * 1.15 + (rng() - 0.5) * 0.32;
      const sx = Math.sin(ang);
      const cz = Math.cos(ang);
      const stemH = 0.42 + t * 0.5 + (rng() - 0.5) * 0.06;
      const stemR = 0.09 + (1 - t * 0.55) * 0.18;

      stems.push(
        makeCurvedStemGeo(
          [
            new THREE.Vector3(sx * 0.02, 0, cz * 0.02),
            new THREE.Vector3(sx * stemR * 0.5, stemH * 0.55, cz * stemR * 0.5),
            new THREE.Vector3(sx * stemR, stemH, cz * stemR),
          ],
          0.015,
          0.008,
          tubSegs,
          radSegs
        )
      );

      pushMatrix(
        leafMats,
        sx * stemR,
        stemH,
        cz * stemR,
        -0.28 - t * 0.56 + (rng() - 0.5) * 0.16,
        ang,
        (rng() - 0.5) * 0.2,
        0.68 + t * 0.24 + rng() * 0.1
      );
    }
    const mergedStems = mergeIndexedGeometries(stems);
    if (mergedStems) canopy.add(new THREE.Mesh(mergedStems, mats.stemGreen));
    const batch = buildInstancedBatch(geos.bird, mats.bird, leafMats, 0.85, 1.3);
    if (batch) canopy.add(batch);
  }

  function addRubberPlant(canopy, rng) {
    const stalks = [
      { ox: 0, oz: 0, topY: 1.02, leanX: 0.05, leanZ: 0.03 },
      { ox: -0.05, oz: 0.04, topY: 0.72, leanX: -0.14, leanZ: 0.1 },
    ];
    const golden = 2.39996;
    const barkGeos = [];
    const leafMats = [];
    const budMats = [];
    stalks.forEach((st, si) => {
      const pts = [
        new THREE.Vector3(st.ox, 0, st.oz),
        new THREE.Vector3(st.ox + st.leanX * 0.5, st.topY * 0.52, st.oz + st.leanZ * 0.5),
        new THREE.Vector3(st.ox + st.leanX, st.topY, st.oz + st.leanZ),
      ];
      barkGeos.push(makeCurvedStemGeo(pts, 0.018, 0.009, tubSegs, radSegs));
      const curve = new THREE.CatmullRomCurve3(pts);

      pushMatrix(
        budMats,
        st.ox + st.leanX,
        st.topY + 0.05,
        st.oz + st.leanZ,
        0,
        0,
        -st.leanX * 0.9,
        1
      );

      const leafCount = isLowEnd ? (si === 0 ? 6 : 4) : isMobile ? (si === 0 ? 8 : 5) : si === 0 ? 12 : 7;
      for (let i = 0; i < leafCount; i++) {
        const t = 0.22 + (i / (leafCount - 1)) * 0.74;
        const p = curve.getPointAt(t);
        pushMatrix(
          leafMats,
          p.x,
          p.y,
          p.z,
          -0.12 - t * 0.52 + (rng() - 0.5) * 0.16,
          si * 2.4 + i * golden + (rng() - 0.5) * 0.25,
          (rng() - 0.5) * 0.18,
          0.68 + (1 - Math.abs(t - 0.55)) * 0.34
        );
      }
    });
    const mergedBark = mergeIndexedGeometries(barkGeos);
    if (mergedBark) canopy.add(new THREE.Mesh(mergedBark, mats.bark));
    const lBatch = buildInstancedBatch(geos.rubber, mats.rubber, leafMats, 0.65, 0.95);
    const bBatch = buildInstancedBatch(geos.bud, mats.budCoral, budMats, 0.9, 0.45);
    if (lBatch) canopy.add(lBatch);
    if (bBatch) canopy.add(bBatch);
  }

  return function createPlant(x, z, species = 'monstera', planter = 'fluted', opts = {}) {
    const rng = createRng(opts.seed || Math.abs(Math.round(x * 73 + z * 197)) + 17);
    const group = new THREE.Group();
    const { potGroup, soilY } = buildPlanter(planter, rng);
    group.add(potGroup);

    const canopy = new THREE.Group();
    canopy.position.y = soilY;

    if (species === 'fiddle') addFiddleLeafFig(canopy, rng);
    else if (species === 'snake') addSnakePlant(canopy, rng);
    else if (species === 'palm') addArecaPalm(canopy, rng);
    else if (species === 'bird') addBirdOfParadise(canopy, rng);
    else if (species === 'rubber') addRubberPlant(canopy, rng);
    else addMonstera(canopy, rng);

    group.add(canopy);
    group.position.set(x, 0, z);
    group.rotation.y = opts.rotY ?? rng() * Math.PI * 2;
    if (opts.scale) group.scale.setScalar(opts.scale);

    return {
      group,
      canopy,
      z,
      phase: rng() * Math.PI * 2,
      swayAmp: species === 'snake' ? 0.005 : species === 'palm' ? 0.015 : 0.01,
    };
  };
}
