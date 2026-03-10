/**
 * Generates all required Tauri icon sizes from an SVG using
 * the built-in Canvas API via the `canvas` npm package.
 * Run: node scripts/generate-icons.mjs
 */
import { createCanvas } from 'canvas';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICONS_DIR = path.join(__dirname, '../src-tauri/icons');

// ── Draw the Life Command Center icon onto a canvas ──────────────────────────
function drawIcon(canvas, size) {
  const ctx = canvas.getContext('2d');
  const s = size;
  const cx = s / 2;
  const cy = s / 2;
  const r = s * 0.46;
  const pad = s * 0.08;

  // Background — deep space dark
  const bg = ctx.createRadialGradient(cx, cy * 0.85, 0, cx, cy, s * 0.72);
  bg.addColorStop(0, '#0d1f3c');
  bg.addColorStop(1, '#050b18');
  ctx.fillStyle = bg;
  // Rounded rect background
  const rr = s * 0.22;
  ctx.beginPath();
  ctx.moveTo(pad + rr, pad);
  ctx.lineTo(s - pad - rr, pad);
  ctx.quadraticCurveTo(s - pad, pad, s - pad, pad + rr);
  ctx.lineTo(s - pad, s - pad - rr);
  ctx.quadraticCurveTo(s - pad, s - pad, s - pad - rr, s - pad);
  ctx.lineTo(pad + rr, s - pad);
  ctx.quadraticCurveTo(pad, s - pad, pad, s - pad - rr);
  ctx.lineTo(pad, pad + rr);
  ctx.quadraticCurveTo(pad, pad, pad + rr, pad);
  ctx.closePath();
  ctx.fill();

  // Outer glow ring
  const ringGrad = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r * 1.05);
  ringGrad.addColorStop(0, 'rgba(34,211,238,0.0)');
  ringGrad.addColorStop(0.7, 'rgba(34,211,238,0.12)');
  ringGrad.addColorStop(1, 'rgba(34,211,238,0.0)');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.05, 0, Math.PI * 2);
  ctx.fill();

  // Main circle outline
  ctx.strokeStyle = 'rgba(34,211,238,0.9)';
  ctx.lineWidth = s * 0.028;
  ctx.shadowColor = 'rgba(34,211,238,0.9)';
  ctx.shadowBlur = s * 0.06;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner orbit ring
  ctx.strokeStyle = 'rgba(167,139,250,0.45)';
  ctx.lineWidth = s * 0.012;
  ctx.setLineDash([s * 0.03, s * 0.04]);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center dot — cyan
  const dotGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.09);
  dotGrad.addColorStop(0, 'rgba(255,255,255,1)');
  dotGrad.addColorStop(0.4, 'rgba(34,211,238,1)');
  dotGrad.addColorStop(1, 'rgba(34,211,238,0)');
  ctx.fillStyle = dotGrad;
  ctx.shadowColor = 'rgba(34,211,238,1)';
  ctx.shadowBlur = s * 0.1;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // 4 tick marks on the ring (N/E/S/W)
  ctx.strokeStyle = 'rgba(34,211,238,0.9)';
  ctx.lineWidth = s * 0.022;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(34,211,238,0.7)';
  ctx.shadowBlur = s * 0.03;
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy], i) => {
    const len = i % 2 === 0 ? s * 0.07 : s * 0.04;
    const inner = r - len / 2;
    const outer = r + len / 2;
    ctx.beginPath();
    ctx.moveTo(cx + dx * inner, cy + dy * inner);
    ctx.lineTo(cx + dx * outer, cy + dy * outer);
    ctx.stroke();
  });
  ctx.shadowBlur = 0;

  // 3 node dots on the outer ring at angular positions
  const nodeAngles = [Math.PI * 0.15, Math.PI * 0.82, Math.PI * 1.45];
  const nodeColors = ['rgba(34,211,238,0.95)', 'rgba(167,139,250,0.9)', 'rgba(74,222,128,0.9)'];
  nodeAngles.forEach((angle, i) => {
    const nx = cx + Math.cos(angle) * r;
    const ny = cy + Math.sin(angle) * r;
    ctx.fillStyle = nodeColors[i];
    ctx.shadowColor = nodeColors[i];
    ctx.shadowBlur = s * 0.05;
    ctx.beginPath();
    ctx.arc(nx, ny, s * 0.038, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.shadowBlur = 0;

  // Connection lines between nodes (subtle)
  ctx.strokeStyle = 'rgba(34,211,238,0.18)';
  ctx.lineWidth = s * 0.01;
  for (let i = 0; i < nodeAngles.length; i++) {
    for (let j = i + 1; j < nodeAngles.length; j++) {
      const ax = cx + Math.cos(nodeAngles[i]) * r;
      const ay = cy + Math.sin(nodeAngles[i]) * r;
      const bx = cx + Math.cos(nodeAngles[j]) * r;
      const by = cy + Math.sin(nodeAngles[j]) * r;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
  }
}

function makeIcon(size) {
  const canvas = createCanvas(size, size);
  drawIcon(canvas, size);
  return canvas.toBuffer('image/png');
}

// Generate all required sizes
const sizes = [16, 32, 64, 128, 256, 512, 1024];
console.log('Generating icons...');

sizes.forEach(size => {
  const buf = makeIcon(size);
  const name = size === 128 ? '128x128.png'
             : size === 256 ? '128x128@2x.png'
             : size === 32  ? '32x32.png'
             : `icon-${size}.png`;
  const outPath = path.join(ICONS_DIR, name);
  fs.writeFileSync(outPath, buf);
  console.log(`  ✓ ${name} (${size}x${size})`);
});

// Write main icon.png at 512
fs.writeFileSync(path.join(ICONS_DIR, 'icon.png'), makeIcon(512));
console.log('  ✓ icon.png (512x512)');

console.log('\nNow run: tauri icon src-tauri/icons/icon.png');
console.log('This will auto-generate .icns, .ico and all sizes.');
