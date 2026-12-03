import { useCallback, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { audioEngine } from '../utils/audioEngine';

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

interface GoldenKeyBadgeProps {
  isHovered: boolean;
  isTurning: boolean;
  burstTrigger: number;
}

const SPARKLE_COLORS = ['#FFE08A', '#F5B942', '#FFF5C8', '#F9A8D4', '#FFFFFF'];

const RING_SPARKLES = [
  { angle: 0, size: 7, delay: '0s' },
  { angle: 52, size: 5, delay: '0.5s' },
  { angle: 108, size: 6.5, delay: '1.1s' },
  { angle: 168, size: 5, delay: '0.3s' },
  { angle: 224, size: 7.5, delay: '0.9s' },
  { angle: 288, size: 5.5, delay: '1.5s' },
];

export function GoldenKeyBadge({
  isHovered,
  isTurning,
  burstTrigger,
}: GoldenKeyBadgeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<BurstParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastBurstRef = useRef(0);

  const syncCanvasResolution = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return { w: 140, h: 140, dpr: 1 };
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(120, rect.width || 140);
    const h = Math.max(120, rect.height || 140);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    return { w, h, dpr };
  }, []);

  const ensureLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const { w, h, dpr } = syncCanvasResolution();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy = p.vy * 0.94 + 0.02;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha * 0.35;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        // Crisp 4-point star sparkle path
        const s = p.size;
        ctx.moveTo(p.x, p.y - s * 1.35);
        ctx.lineTo(p.x + s * 0.36, p.y - s * 0.36);
        ctx.lineTo(p.x + s * 1.35, p.y);
        ctx.lineTo(p.x + s * 0.36, p.y + s * 0.36);
        ctx.lineTo(p.x, p.y + s * 1.35);
        ctx.lineTo(p.x - s * 0.36, p.y + s * 0.36);
        ctx.lineTo(p.x - s * 1.35, p.y);
        ctx.lineTo(p.x - s * 0.36, p.y - s * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (list.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [syncCanvasResolution]);

  const spawnKeySparkleBurst = useCallback(
    (count = 16) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const { w, h } = syncCanvasResolution();
      const cx = w / 2;
      const cy = h / 2;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 1.15 + Math.random() * 2.1;
        particlesRef.current.push({
          x: cx + Math.cos(angle) * 14,
          y: cy + Math.sin(angle) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.8 + Math.random() * 1.8,
          alpha: 1,
          decay: 0.022 + Math.random() * 0.014,
          color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
        });
      }
      ensureLoop();
    },
    [ensureLoop, syncCanvasResolution]
  );

  useEffect(() => {
    syncCanvasResolution();
    window.addEventListener('resize', syncCanvasResolution);
    return () => {
      window.removeEventListener('resize', syncCanvasResolution);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [syncCanvasResolution]);

  useEffect(() => {
    if (burstTrigger > 0 && burstTrigger !== lastBurstRef.current) {
      lastBurstRef.current = burstTrigger;
      audioEngine.prepareFromUserGesture();
      audioEngine.playLockClick();
      spawnKeySparkleBurst(isTurning ? 22 : 14);
    }
  }, [burstTrigger, isTurning, spawnKeySparkleBurst]);

  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{
        width: 'clamp(3.4rem, 11dvh, 6rem)',
        height: 'clamp(3.4rem, 11dvh, 6rem)',
      }}
    >
      {/* Soft pulsing golden glow aura */}
      <div
        aria-hidden="true"
        className="animate-key-glow absolute -inset-2 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(255,224,138,0.42) 0%, rgba(245,185,66,0.18) 52%, transparent 74%)',
        }}
      />

      {/* Slowly rotating ring of tiny twinkling SVG sparkles around the badge */}
      <div
        aria-hidden="true"
        className="animate-sparkle-ring absolute -inset-3 pointer-events-none"
      >
        {RING_SPARKLES.map((sp, idx) => {
          const rad = (sp.angle * Math.PI) / 180;
          const xPct = 50 + Math.cos(rad) * 48;
          const yPct = 50 + Math.sin(rad) * 48;
          return (
            <svg
              key={idx}
              viewBox="0 0 16 16"
              shapeRendering="geometricPrecision"
              className="animate-twinkle absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${xPct}%`,
                top: `${yPct}%`,
                width: `${sp.size * 1.45}px`,
                height: `${sp.size * 1.45}px`,
                animationDelay: sp.delay,
              }}
            >
              <path
                d="M8 0.5L9.8 6.2L15.5 8L9.8 9.8L8 15.5L6.2 9.8L0.5 8L6.2 6.2Z"
                fill={idx % 2 === 0 ? '#FFE08A' : '#FBCFE8'}
              />
            </svg>
          );
        })}
      </div>

      {/* DPR-aware canvas overlay for hover/tap sparkle burst */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute -inset-6 w-[calc(100%+3rem)] h-[calc(100%+3rem)] pointer-events-none z-20"
      />

      {/* Circular Glass Badge with thin golden rim */}
      <div
        className={`relative z-10 w-full h-full rounded-full border backdrop-blur-md flex items-center justify-center overflow-hidden p-2.5 sm:p-3 transition-colors duration-300 ${
          isHovered || isTurning
            ? 'border-amber-200/85 bg-gradient-to-br from-amber-300/24 via-rose-300/14 to-purple-950/45 shadow-[0_0_26px_rgba(255,224,138,0.48)]'
            : 'border-amber-200/50 bg-gradient-to-br from-amber-200/14 via-rose-300/8 to-purple-950/35 shadow-[0_0_16px_rgba(245,185,66,0.28)]'
        }`}
      >
        {/* Inner delicate hairline border */}
        <div
          aria-hidden="true"
          className="absolute inset-1 rounded-full border border-amber-100/20 pointer-events-none"
        />

        {/* Periodic GPU Shimmer Sweep */}
        <div
          aria-hidden="true"
          className="animate-key-shimmer absolute inset-y-0 left-0 w-1/2 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255, 248, 214, 0.55) 50%, transparent 100%)',
          }}
        />

        {/* Lock-turning motion wrapper on hover/tap + idle hanging float */}
        <motion.div
          animate={
            isTurning
              ? { rotate: [0, 52, 85], scale: [1, 1.12, 1.04] }
              : isHovered
              ? { rotate: 24, scale: 1.09 }
              : { rotate: 0, scale: 1 }
          }
          transition={{ duration: isTurning ? 0.34 : 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="w-full h-full flex items-center justify-center"
        >
          <div className={isTurning || isHovered ? 'w-full h-full -rotate-[38deg]' : 'w-full h-full animate-key-float'}>
            {/* 4K Crisp Inline SVG Ornate Heart-Bow Golden Key */}
            <svg
              viewBox="0 0 64 64"
              shapeRendering="geometricPrecision"
              className="w-full h-full drop-shadow-[0_3px_8px_rgba(20,6,38,0.65)]"
              aria-hidden="true"
            >
              <defs>
                {/* Soft Gold Gradient (#FFE08A to #F5B942) with rich rose-gold undertone */}
                <linearGradient id="portalKeyGold" x1="10%" y1="8%" x2="92%" y2="92%">
                  <stop offset="0%" stopColor="#FFF6CC" />
                  <stop offset="28%" stopColor="#FFE08A" />
                  <stop offset="68%" stopColor="#F5B942" />
                  <stop offset="100%" stopColor="#D6921E" />
                </linearGradient>

                {/* Specular Highlight Gradient */}
                <linearGradient id="portalKeyHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                  <stop offset="55%" stopColor="#FFE08A" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#F5B942" stopOpacity="0" />
                </linearGradient>

                {/* Subtle Inner Shadow Filter for sculpted depth */}
                <filter id="portalKeyInnerShadow" x="-15%" y="-15%" width="130%" height="130%">
                  <feOffset dx="0" dy="1.2" />
                  <feGaussianBlur stdDeviation="1" result="offset-blur" />
                  <feComposite operator="out" in="SourceGraphic" in2="offset-blur" result="inverse" />
                  <feFlood floodColor="#78350F" floodOpacity="0.55" result="color" />
                  <feComposite operator="in" in="color" in2="inverse" result="shadow" />
                  <feComposite operator="over" in="shadow" in2="SourceGraphic" />
                </filter>
              </defs>

              <g filter="url(#portalKeyInnerShadow)">
                {/* Ornate Heart-Shaped Key Bow (Head) */}
                <path
                  d="M21 15.5c-4.9 0-8.6 3.7-8.6 8.3 0 6.1 6.7 10.6 10.7 13.7 1 0.8 2.4 0.8 3.4 0 4-3.1 10.7-7.6 10.7-13.7 0-4.6-3.7-8.3-8.6-8.3-2.2 0-4.2 1-5.5 2.5-1.3-1.5-3.3-2.5-5.5-2.5Zm3.8 5.2c1.2-1.2 3-1.4 4.3-0.3 1.4 1.1 1.6 3.2 0.3 4.8-1.1 1.4-2.9 2.9-4.6 4.2-1.7-1.3-3.5-2.8-4.6-4.2-1.3-1.6-1.1-3.7 0.3-4.8 1.3-1.1 3.1-0.9 4.3 0.3Z"
                  fill="url(#portalKeyGold)"
                  stroke="#92580A"
                  strokeOpacity="0.45"
                  strokeWidth="0.8"
                  fillRule="evenodd"
                  transform="rotate(-90 25 27)"
                />

                {/* Key Crown Accent on Top of Bow */}
                <circle cx="9.2" cy="27" r="2.2" fill="url(#portalKeyGold)" stroke="#FFF6CC" strokeWidth="0.6" />

                {/* Ornate Collar Rings connecting Bow & Shaft */}
                <rect x="29.5" y="23.2" width="3" height="7.6" rx="1.4" fill="url(#portalKeyGold)" stroke="#92580A" strokeOpacity="0.38" strokeWidth="0.6" />
                <rect x="33.2" y="24.2" width="2.2" height="5.6" rx="1" fill="url(#portalKeyGold)" />

                {/* Cylindrical Shaft */}
                <rect x="34.5" y="25.2" width="21.5" height="3.6" rx="1.8" fill="url(#portalKeyGold)" />

                {/* Tip Finial */}
                <circle cx="56" cy="27" r="2.1" fill="url(#portalKeyGold)" />

                {/* Decorative Notched Key Teeth (Bit) */}
                <path
                  d="M44.5 28.6h9.2v6.6c0 1.1-0.9 2-2 2h-1.4v-3.2h-2.1v2.6h-1.8v-4h-1.9v-4Z"
                  fill="url(#portalKeyGold)"
                  stroke="#92580A"
                  strokeOpacity="0.35"
                  strokeWidth="0.6"
                  strokeLinejoin="round"
                />
              </g>

              {/* Specular Top Rim Highlight on Shaft & Bow */}
              <path
                d="M35.5 26.2h19"
                stroke="url(#portalKeyHighlight)"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              <path
                d="M14.5 20.4c1.6-2.2 4.6-2.9 7-1.6"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.72"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
