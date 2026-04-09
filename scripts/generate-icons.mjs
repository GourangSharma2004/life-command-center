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
  const pad = s * 0.0;
  const rr = s * 0.22; // corner radius

  // ── Background: deep navy radial gradient ────────────────────────────────
  const bg = ctx.createRadialGradient(cx, cy * 0.7, 0, cx, cy, s * 0.75);
  bg.addColorStop(0, '#112044');
  bg.addColorStop(0.5, '#0a1830');
  bg.addColorStop(1, '#060e1f');
  ctx.fillStyle = bg;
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

  // ── Ambient center glow (soft blue bloom behind everything) ──────────────
  const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.45);
  bloom.addColorStop(0, 'rgba(0,180,255,0.18)');
  bloom.addColorStop(0.5, 'rgba(0,120,200,0.08)');
  bloom.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.45, 0, Math.PI * 2);
  ctx.fill();

  const outerR = s * 0.33;
  const innerR = s * 0.22;
  ctx.lineCap = 'round';

  // ── LEFT ARC: large white C-shape (~240 deg, opens to the right) ─────────
  // Runs from ~120° to ~240° clockwise (bottom-left to top-left opening right)
  const leftStart = (Math.PI / 180) * 125;
  const leftEnd   = (Math.PI / 180) * 235;

  // Glow pass (wide, low alpha)
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = s * 0.075;
  ctx.shadowColor = 'rgba(200,230,255,0.6)';
  ctx.shadowBlur = s * 0.08;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, leftStart, leftEnd);
  ctx.stroke();

  // Crisp bright pass
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = s * 0.038;
  ctx.shadowColor = 'rgba(180,220,255,0.9)';
  ctx.shadowBlur = s * 0.05;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, leftStart, leftEnd);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // ── RIGHT ARC: small cyan arc (~120 deg, top-right quadrant) ─────────────
  // Runs from ~330° to ~90° (upper-right quadrant, opens to left)
  const rightStart = (Math.PI / 180) * 330;
  const rightEnd   = (Math.PI / 180) * 450; // 90° normalised

  // Glow pass
  ctx.strokeStyle = 'rgba(0,220,255,0.3)';
  ctx.lineWidth = s * 0.065;
  ctx.shadowColor = 'rgba(0,220,255,0.7)';
  ctx.shadowBlur = s * 0.1;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, rightStart, rightEnd);
  ctx.stroke();

  // Crisp bright pass
  ctx.strokeStyle = 'rgba(0,230,255,0.95)';
  ctx.lineWidth = s * 0.032;
  ctx.shadowColor = 'rgba(0,230,255,1)';
  ctx.shadowBlur = s * 0.06;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, rightStart, rightEnd);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // ── HORIZONTAL CROSSHAIR LINE ─────────────────────────────────────────────
  const lineY  = cy;
  const lineX1 = cx - s * 0.38;
  const lineX2 = cx + s * 0.38;

  // Glow pass (wide soft)
  ctx.strokeStyle = 'rgba(0,220,255,0.25)';
  ctx.lineWidth = s * 0.06;
  ctx.shadowColor = 'rgba(0,220,255,0.6)';
  ctx.shadowBlur = s * 0.08;
  ctx.beginPath();
  ctx.moveTo(lineX1, lineY);
  ctx.lineTo(lineX2, lineY);
  ctx.stroke();

  // Crisp bright line
  ctx.strokeStyle = 'rgba(0,230,255,0.95)';
  ctx.lineWidth = s * 0.022;
  ctx.shadowColor = 'rgba(0,230,255,1)';
  ctx.shadowBlur = s * 0.05;
  ctx.beginPath();
  ctx.moveTo(lineX1, lineY);
  ctx.lineTo(lineX2, lineY);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // ── CENTER DOT ────────────────────────────────────────────────────────────
  const dotR = s * 0.055;

  // Outer soft glow
  const dotGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, dotR * 3.5);
  dotGlow.addColorStop(0, 'rgba(0,220,255,0.5)');
  dotGlow.addColorStop(0.4, 'rgba(0,180,255,0.2)');
  dotGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = dotGlow;
  ctx.beginPath();
  ctx.arc(cx, cy, dotR * 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Solid dot with white core
  const dotFill = ctx.createRadialGradient(cx, cy, 0, cx, cy, dotR);
  dotFill.addColorStop(0, 'rgba(255,255,255,1)');
  dotFill.addColorStop(0.45, 'rgba(120,230,255,1)');
  dotFill.addColorStop(1, 'rgba(0,180,255,0.9)');
  ctx.fillStyle = dotFill;
  ctx.shadowColor = 'rgba(0,220,255,1)';
  ctx.shadowBlur = s * 0.08;
  ctx.beginPath();
  ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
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
