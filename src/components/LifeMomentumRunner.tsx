import React, { useEffect, useRef, useState } from 'react';

interface Props {
  progressPercent: number;
}

type State = 'idle' | 'walk' | 'jog' | 'run';

function getState(p: number): State {
  if (p === 0)  return 'idle';
  if (p <= 40)  return 'walk';
  if (p <= 80)  return 'jog';
  return 'run';
}

const SPEED_MAP: Record<State, number> = {
  idle: 0,
  walk: 1.1,
  jog:  2.4,
  run:  4.6,
};

const COLOR_MAP: Record<State, { primary: string; glow: string; ground: string }> = {
  idle: { primary: 'rgba(148,163,184,0.7)',  glow: 'rgba(148,163,184,0.15)', ground: 'rgba(148,163,184,0.08)' },
  walk: { primary: 'rgba(34,211,238,0.85)',  glow: 'rgba(34,211,238,0.2)',   ground: 'rgba(34,211,238,0.1)'  },
  jog:  { primary: 'rgba(167,139,250,0.9)',  glow: 'rgba(167,139,250,0.25)', ground: 'rgba(167,139,250,0.1)' },
  run:  { primary: 'rgba(74,222,128,0.95)',  glow: 'rgba(74,222,128,0.35)',  ground: 'rgba(74,222,128,0.12)' },
};

// Stride cycle speeds (radians per frame)
const STRIDE_SPEED: Record<State, number> = {
  idle: 0.012,
  walk: 0.10,
  jog:  0.16,
  run:  0.24,
};

const W = 56; // canvas width
const H = 80; // canvas height

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  phase: number,        // 0..2π stride cycle
  state: State,
) {
  const col = COLOR_MAP[state];
  const isIdle = state === 'idle';

  // Derived stroke/fill colours
  const skinColor    = '#f0c090';
  const hairColor    = '#2a1a0a';
  const shirtColor   = col.primary;
  const pantsColor   = state === 'run'  ? 'rgba(74,180,100,0.9)'
                     : state === 'jog'  ? 'rgba(130,100,230,0.9)'
                     : state === 'walk' ? 'rgba(20,160,190,0.9)'
                     : 'rgba(100,120,140,0.7)';
  const shoeColor    = '#1a1a2e';
  const glowColor    = col.glow;

  ctx.clearRect(0, 0, W, H);

  // ── glow halo underneath character ──────────────────────────
  const grad = ctx.createRadialGradient(W/2, H-4, 2, W/2, H-4, 22);
  grad.addColorStop(0, glowColor);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(W/2, H-4, 22, 6, 0, 0, Math.PI*2);
  ctx.fill();

  // ── leg angles ──────────────────────────────────────────────
  const legSwing   = isIdle ? Math.sin(phase) * 0.08 : Math.sin(phase) * 0.55;
  const kneeSwing  = isIdle ? 0 : Math.max(0, -Math.sin(phase)) * 0.6;
  const legSwing2  = -legSwing;
  const kneeSwing2 = isIdle ? 0 : Math.max(0, Math.sin(phase)) * 0.6;

  const armSwing   = isIdle ? Math.sin(phase) * 0.06 : -Math.sin(phase) * 0.5;
  const armSwing2  = -armSwing;

  // body bob
  const bob = isIdle ? Math.abs(Math.sin(phase)) * 1 : Math.abs(Math.sin(phase * 2)) * (state === 'run' ? 3 : 1.5);

  // ── root positions ──────────────────────────────────────────
  const hipX  = W / 2;
  const hipY  = 54 - bob;
  const shoulderY = hipY - 14;
  const neckY     = shoulderY - 2;
  const headY     = neckY - 7;

  // ── helper: draw filled rounded limb segment ────────────────
  function drawLimb(
    x1: number, y1: number,
    x2: number, y2: number,
    thickness: number,
    color: string,
  ) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const half  = thickness / 2;
    ctx.beginPath();
    ctx.moveTo(x1 + Math.cos(angle + Math.PI/2)*half, y1 + Math.sin(angle + Math.PI/2)*half);
    ctx.lineTo(x2 + Math.cos(angle + Math.PI/2)*half, y2 + Math.sin(angle + Math.PI/2)*half);
    ctx.lineTo(x2 + Math.cos(angle - Math.PI/2)*half, y2 + Math.sin(angle - Math.PI/2)*half);
    ctx.lineTo(x1 + Math.cos(angle - Math.PI/2)*half, y1 + Math.sin(angle - Math.PI/2)*half);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    // end caps
    ctx.beginPath(); ctx.arc(x1, y1, half, 0, Math.PI*2); ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.arc(x2, y2, half, 0, Math.PI*2); ctx.fillStyle = color; ctx.fill();
  }

  // ── BACK LEG (offset -5px so always visible beside front leg) ────
  const bl_hipX       = hipX - 5;
  const bl_thighAngle = Math.PI/2 + legSwing2;
  const bl_thighLen   = 14;
  const bl_kneeX = bl_hipX + Math.cos(bl_thighAngle) * bl_thighLen;
  const bl_kneeY = hipY    + Math.sin(bl_thighAngle) * bl_thighLen;
  const bl_shinAngle  = bl_thighAngle + kneeSwing2;
  const bl_shinLen    = 12;
  const bl_footX = bl_kneeX + Math.cos(bl_shinAngle) * bl_shinLen;
  const bl_footY = bl_kneeY + Math.sin(bl_shinAngle) * bl_shinLen;

  drawLimb(bl_hipX, hipY, bl_kneeX, bl_kneeY, 6, pantsColor + '88');
  drawLimb(bl_kneeX, bl_kneeY, bl_footX, bl_footY, 5, pantsColor + '88');
  // back shoe
  ctx.beginPath();
  ctx.ellipse(bl_footX + 3, bl_footY + 2, 7, 3, bl_shinAngle * 0.3, 0, Math.PI*2);
  ctx.fillStyle = shoeColor + '99';
  ctx.fill();

  // ── BACK ARM (offset -4px so always visible) ────────────────
  const ba_angle  = Math.PI * 0.15 + armSwing2;
  const ba_len    = 11;
  const ba_originX = hipX - 4;
  const ba_elbowX = ba_originX + Math.cos(ba_angle) * ba_len;
  const ba_elbowY = shoulderY + 2 + Math.sin(ba_angle) * ba_len;
  const ba_forearmAngle = ba_angle + (isIdle ? 0.1 : 0.4);
  const ba_handX  = ba_elbowX + Math.cos(ba_forearmAngle) * 9;
  const ba_handY  = ba_elbowY + Math.sin(ba_forearmAngle) * 9;

  drawLimb(ba_originX, shoulderY + 2, ba_elbowX, ba_elbowY, 4, shirtColor + '88');
  drawLimb(ba_elbowX, ba_elbowY, ba_handX, ba_handY, 3.5, skinColor + '99');

  // ── TORSO ───────────────────────────────────────────────────
  ctx.beginPath();
  ctx.moveTo(hipX - 7, hipY);
  ctx.lineTo(hipX + 7, hipY);
  ctx.lineTo(hipX + 5, shoulderY);
  ctx.lineTo(hipX - 5, shoulderY);
  ctx.closePath();
  ctx.fillStyle = shirtColor;
  ctx.fill();

  // collar / neck detail
  ctx.beginPath();
  ctx.moveTo(hipX - 4, shoulderY);
  ctx.lineTo(hipX + 4, shoulderY);
  ctx.lineTo(hipX + 2, neckY);
  ctx.lineTo(hipX - 2, neckY);
  ctx.closePath();
  ctx.fillStyle = skinColor;
  ctx.fill();

  // ── FRONT LEG ───────────────────────────────────────────────
  const fl_thighAngle = Math.PI/2 + legSwing;
  const fl_thighLen   = 14;
  const fl_kneeX = hipX + Math.cos(fl_thighAngle) * fl_thighLen;
  const fl_kneeY = hipY + Math.sin(fl_thighAngle) * fl_thighLen;
  const fl_shinAngle  = fl_thighAngle + kneeSwing;
  const fl_shinLen    = 12;
  const fl_footX = fl_kneeX + Math.cos(fl_shinAngle) * fl_shinLen;
  const fl_footY = fl_kneeY + Math.sin(fl_shinAngle) * fl_shinLen;

  drawLimb(hipX, hipY, fl_kneeX, fl_kneeY, 6, pantsColor);
  drawLimb(fl_kneeX, fl_kneeY, fl_footX, fl_footY, 5, pantsColor);
  // front shoe
  ctx.beginPath();
  ctx.ellipse(fl_footX + 4, fl_footY + 2, 8, 3.5, fl_shinAngle * 0.3, 0, Math.PI*2);
  ctx.fillStyle = shoeColor;
  ctx.fill();

  // ── FRONT ARM ───────────────────────────────────────────────
  const fa_angle  = Math.PI * 0.15 + armSwing;
  const fa_len    = 11;
  const fa_elbowX = hipX + 2 + Math.cos(fa_angle) * fa_len;
  const fa_elbowY = shoulderY + 2 + Math.sin(fa_angle) * fa_len;
  const fa_forearmAngle = fa_angle + (isIdle ? 0.1 : 0.4);
  const fa_handX  = fa_elbowX + Math.cos(fa_forearmAngle) * 9;
  const fa_handY  = fa_elbowY + Math.sin(fa_forearmAngle) * 9;

  drawLimb(hipX + 2, shoulderY + 2, fa_elbowX, fa_elbowY, 4, shirtColor);
  drawLimb(fa_elbowX, fa_elbowY, fa_handX, fa_handY, 3.5, skinColor);

  // ── HEAD ────────────────────────────────────────────────────
  // skull
  ctx.beginPath();
  ctx.arc(hipX, headY, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = skinColor;
  ctx.fill();

  // hair
  ctx.beginPath();
  ctx.arc(hipX, headY, 7.5, -Math.PI * 0.9, Math.PI * 0.05);
  ctx.lineTo(hipX + 3, headY - 7);
  ctx.lineTo(hipX - 1, headY - 9);
  ctx.lineTo(hipX - 5, headY - 7);
  ctx.closePath();
  ctx.fillStyle = hairColor;
  ctx.fill();

  // eye
  const eyeX = hipX + 3.5;
  const eyeY = headY - 1;
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#1a1a2e';
  ctx.fill();
  // eye shine
  ctx.beginPath();
  ctx.arc(eyeX + 0.5, eyeY - 0.5, 0.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fill();

  // ear
  ctx.beginPath();
  ctx.arc(hipX - 7, headY + 1, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = skinColor;
  ctx.fill();

  // ── shirt logo dot ───────────────────────────────────────────
  ctx.beginPath();
  ctx.arc(hipX, shoulderY + 6, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fill();
}

/* ── Main component ── */
const LifeMomentumRunner: React.FC<Props> = ({ progressPercent }) => {
  const state   = getState(progressPercent);
  const col     = COLOR_MAP[state];
  const isRun   = state === 'run';

  const trackRef    = useRef<HTMLDivElement>(null);
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const posRef      = useRef(0);
  const phaseRef    = useRef(0);
  const rafRef      = useRef(0);
  const stateRef    = useRef(state);
  const [xPos, setXPos] = useState(0);

  useEffect(() => { stateRef.current = state; }, [state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const track  = trackRef.current;
    if (!canvas || !track) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = () => {
      const s     = stateRef.current;
      const maxX  = track.clientWidth - W;
      const speed = SPEED_MAP[s];

      // advance phase
      phaseRef.current += STRIDE_SPEED[s];

      // draw frame
      drawCharacter(ctx, phaseRef.current, s);

      // move position
      if (speed > 0) {
        posRef.current += speed;
        if (posRef.current > maxX) posRef.current = 0;
        setXPos(posRef.current);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div
      ref={trackRef}
      style={{
        flex: 1,
        position: 'relative',
        height: `${H + 8}px`,
        pointerEvents: 'none',
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Ground line */}
      <div style={{
        position: 'absolute',
        bottom: '6px',
        left: 0, right: 0,
        height: '1px',
        background: `linear-gradient(90deg, transparent 0%, ${col.ground} 20%, ${col.ground} 80%, transparent 100%)`,
        transition: 'background 0.6s ease',
      }} />

      {/* Run trail — fading ghost canvases */}
      {isRun && [1,2,3].map(i => (
        <canvas
          key={i}
          width={W} height={H}
          style={{
            position: 'absolute',
            bottom: '6px',
            left: `${xPos - i * 14}px`,
            opacity: 0.09 - i * 0.02,
            filter: `blur(${i * 1.8}px)`,
            imageRendering: 'pixelated',
          }}
          ref={el => {
            if (el) {
              const c = el.getContext('2d');
              if (c) drawCharacter(c, phaseRef.current, state);
            }
          }}
        />
      ))}

      {/* Main character canvas */}
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        style={{
          position: 'absolute',
          bottom: '6px',
          left: `${xPos}px`,
          filter: isRun
            ? `drop-shadow(0 0 8px ${col.glow}) drop-shadow(0 0 18px ${col.glow})`
            : `drop-shadow(0 0 5px ${col.glow})`,
          transition: 'filter 0.6s ease',
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
};

export default LifeMomentumRunner;
