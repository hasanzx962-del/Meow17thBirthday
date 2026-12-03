import { useEffect, useRef } from 'react';
import { MeowMood } from '../types';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  currentAlpha: number;
  r: number;
  g: number;
  b: number;
  targetR: number;
  targetG: number;
  targetB: number;
  twinklePhase: number;
  kind: 'orb' | 'sparkle' | 'heart' | 'paw';
  exiting?: boolean;
  life?: number;
  maxLife?: number;
}

interface MoodAmbientConfig {
  colors: string[];
  densityMultiplier: number;
  speedMultiplier: number;
  sparkleRatio: number;
  alphaBoost: number;
}

const MOOD_AMBIENT_CONFIG: Record<MeowMood, MoodAmbientConfig> = {
  happy: {
    colors: ['#F9A8D4', '#FDE68A', '#C4B5FD', '#FDA4AF', '#A5F3FC', '#FFFFFF'],
    densityMultiplier: 1.0,
    speedMultiplier: 1.0,
    sparkleRatio: 0.28,
    alphaBoost: 1.0,
  },
  excited: {
    colors: ['#FDE68A', '#FBBF24', '#F472B6', '#FB7185', '#F9A8D4', '#FFFFFF'],
    densityMultiplier: 1.45,
    speedMultiplier: 1.35,
    sparkleRatio: 0.48,
    alphaBoost: 1.12,
  },
  wink: {
    colors: ['#E879F9', '#C084FC', '#F472B6', '#67E8F9', '#FDE68A', '#F9A8D4'],
    densityMultiplier: 1.2,
    speedMultiplier: 1.15,
    sparkleRatio: 0.36,
    alphaBoost: 1.05,
  },
  sparkle: {
    colors: ['#A5F3FC', '#67E8F9', '#DDD6FE', '#E0F2FE', '#FDE68A', '#FFFFFF'],
    densityMultiplier: 1.4,
    speedMultiplier: 0.95,
    sparkleRatio: 0.72,
    alphaBoost: 1.15,
  },
  cozy: {
    colors: ['#FECDD3', '#FBCFE8', '#FDE68A', '#DDD6FE', '#FDA4AF', '#FFF1F2'],
    densityMultiplier: 0.72,
    speedMultiplier: 0.65,
    sparkleRatio: 0.2,
    alphaBoost: 0.85,
  },
};

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function pickRandomRgb(colors: string[]): RGB {
  const hex = colors[Math.floor(Math.random() * colors.length)];
  return hexToRgb(hex);
}

interface AmbientCanvasProps {
  mood?: MeowMood;
}

export function AmbientCanvas({ mood = 'happy' }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moodRef = useRef<MeowMood>(mood);
  const syncMoodRef = useRef<((nextMood: MeowMood) => void) | null>(null);

  useEffect(() => {
    moodRef.current = mood;
    syncMoodRef.current?.(mood);
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 3);

    const applyCanvasResolution = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };

    applyCanvasResolution();

    const getBaseCount = () =>
      prefersReduced
        ? 18
        : Math.min(96, Math.max(24, Math.floor((width * height) / 28000)));

    const getSizeScale = () => Math.min(1.45, Math.max(1, width / 1600));

    const getTargetCount = (m: MeowMood) => {
      const cfg = MOOD_AMBIENT_CONFIG[m];
      return Math.max(12, Math.round(getBaseCount() * cfg.densityMultiplier));
    };

    const createAmbientParticle = (m: MeowMood, fadeIn = false): Particle => {
      const cfg = MOOD_AMBIENT_CONFIG[m];
      const rgb = pickRandomRgb(cfg.colors);
      const baseAlpha = 0.25 + Math.random() * 0.55;
      const sizeScale = getSizeScale();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28 * sizeScale,
        vy: (-0.15 - Math.random() * 0.35) * sizeScale,
        size: (1.5 + Math.random() * 3.2) * sizeScale,
        alpha: baseAlpha,
        currentAlpha: fadeIn ? 0.01 : baseAlpha,
        r: rgb.r,
        g: rgb.g,
        b: rgb.b,
        targetR: rgb.r,
        targetG: rgb.g,
        targetB: rgb.b,
        twinklePhase: Math.random() * Math.PI * 2,
        kind: Math.random() < cfg.sparkleRatio ? 'sparkle' : 'orb',
        exiting: false,
      };
    };

    const initialMood = moodRef.current;
    let currentSpeedScale = MOOD_AMBIENT_CONFIG[initialMood].speedMultiplier;
    let currentAlphaBoost = MOOD_AMBIENT_CONFIG[initialMood].alphaBoost;

    const particles: Particle[] = Array.from({ length: getTargetCount(initialMood) }, () =>
      createAmbientParticle(initialMood, false)
    );

    const syncParticlesToMood = (nextMood: MeowMood) => {
      const cfg = MOOD_AMBIENT_CONFIG[nextMood];
      const targetCount = getTargetCount(nextMood);

      const activeParticles = particles.filter((p) => !p.exiting);

      // Update existing active particles toward the new mood's palette & sparkle mix
      for (const p of particles) {
        const nextRgb = pickRandomRgb(cfg.colors);
        p.targetR = nextRgb.r;
        p.targetG = nextRgb.g;
        p.targetB = nextRgb.b;
        p.kind = Math.random() < cfg.sparkleRatio ? 'sparkle' : 'orb';
      }

      if (activeParticles.length < targetCount) {
        // Reactivate exiting particles first before adding new ones
        let needed = targetCount - activeParticles.length;
        for (const p of particles) {
          if (needed <= 0) break;
          if (p.exiting) {
            p.exiting = false;
            needed -= 1;
          }
        }
        for (let i = 0; i < needed; i++) {
          particles.push(createAmbientParticle(nextMood, true));
        }
      } else if (activeParticles.length > targetCount) {
        let toFadeOut = activeParticles.length - targetCount;
        for (let i = particles.length - 1; i >= 0 && toFadeOut > 0; i--) {
          if (!particles[i].exiting) {
            particles[i].exiting = true;
            toFadeOut -= 1;
          }
        }
      }
    };

    syncMoodRef.current = syncParticlesToMood;

    let orientationTimer: number | null = null;
    const handleResize = () => {
      if (!canvas) return;
      applyCanvasResolution();
      syncParticlesToMood(moodRef.current);
    };
    const handleOrientationChange = () => {
      handleResize();
      if (orientationTimer !== null) window.clearTimeout(orientationTimer);
      orientationTimer = window.setTimeout(handleResize, 120);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);

    const burstParticles: Particle[] = [];

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      const cfg = MOOD_AMBIENT_CONFIG[moodRef.current];
      const sizeScale = getSizeScale();
      const count = 9;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = (1.2 + Math.random() * 2.4) * sizeScale;
        const rgb = pickRandomRgb(cfg.colors);
        burstParticles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          size: (i === 0 ? 7 : 3 + Math.random() * 3) * sizeScale,
          alpha: 0.95,
          currentAlpha: 0.95,
          r: rgb.r,
          g: rgb.g,
          b: rgb.b,
          targetR: rgb.r,
          targetG: rgb.g,
          targetB: rgb.b,
          twinklePhase: 0,
          kind: i === 0 ? 'paw' : i % 3 === 0 ? 'heart' : 'sparkle',
          life: 0,
          maxLife: 38 + Math.random() * 16,
        });
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);

    const drawSparkle = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.6);
      ctx.quadraticCurveTo(0, 0, r * 1.6, 0);
      ctx.quadraticCurveTo(0, 0, 0, r * 1.6);
      ctx.quadraticCurveTo(0, 0, -r * 1.6, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r * 1.6);
      ctx.fill();
      ctx.restore();
    };

    const drawHeart = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.translate(x, y);
      const s = r * 0.7;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.5, -s * 0.4, -s * 0.8, -s * 1.8, 0, -s * 0.7);
      ctx.bezierCurveTo(s * 0.8, -s * 1.8, s * 1.5, -s * 0.4, 0, s);
      ctx.fill();
      ctx.restore();
    };

    const drawMiniPaw = (x: number, y: number, r: number, color: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.translate(x, y);
      // Main pad
      ctx.beginPath();
      ctx.ellipse(0, r * 0.35, r * 0.65, r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // 3 little toe beans
      const toes = [
        [-r * 0.65, -r * 0.3],
        [0, -r * 0.55],
        [r * 0.65, -r * 0.3],
      ];
      for (const [tx, ty] of toes) {
        ctx.beginPath();
        ctx.arc(tx, ty, r * 0.26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    let rafId = 0;
    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const targetCfg = MOOD_AMBIENT_CONFIG[moodRef.current];
      currentSpeedScale += (targetCfg.speedMultiplier - currentSpeedScale) * 0.03;
      currentAlphaBoost += (targetCfg.alphaBoost - currentAlphaBoost) * 0.03;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Smooth RGB transition toward mood target color
        p.r += (p.targetR - p.r) * 0.035;
        p.g += (p.targetG - p.g) * 0.035;
        p.b += (p.targetB - p.b) * 0.035;

        // Smooth fade in / fade out when mood density changes
        if (p.exiting) {
          p.currentAlpha += (0 - p.currentAlpha) * 0.04;
          if (p.currentAlpha <= 0.01) {
            particles.splice(i, 1);
            continue;
          }
        } else {
          p.currentAlpha += (p.alpha - p.currentAlpha) * 0.04;
        }

        if (!prefersReduced) {
          p.x += p.vx * currentSpeedScale;
          p.y += p.vy * currentSpeedScale;
          p.twinklePhase += 0.03 * currentSpeedScale;
          if (p.y < -12) p.y = height + 12;
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const colorStr = `rgb(${Math.round(p.r)}, ${Math.round(p.g)}, ${Math.round(p.b)})`;
        const a = Math.min(
          1,
          p.currentAlpha * currentAlphaBoost * (0.65 + 0.35 * Math.sin(p.twinklePhase))
        );

        if (p.kind === 'sparkle') {
          drawSparkle(p.x, p.y, p.size, colorStr, a);
        } else {
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = colorStr;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const bp = burstParticles[i];
        bp.life = (bp.life ?? 0) + 1;
        bp.x += bp.vx;
        bp.y += bp.vy;
        bp.vy += 0.04;
        const progress = bp.life / (bp.maxLife ?? 40);
        const a = Math.max(0, 1 - progress);
        const colorStr = `rgb(${Math.round(bp.r)}, ${Math.round(bp.g)}, ${Math.round(bp.b)})`;
        if (bp.kind === 'paw') {
          drawMiniPaw(bp.x, bp.y, bp.size, colorStr, a);
        } else if (bp.kind === 'heart') {
          drawHeart(bp.x, bp.y, bp.size, colorStr, a);
        } else {
          drawSparkle(bp.x, bp.y, bp.size, colorStr, a);
        }
        if (progress >= 1) {
          burstParticles.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      syncMoodRef.current = null;
      cancelAnimationFrame(rafId);
      if (orientationTimer !== null) window.clearTimeout(orientationTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none"
    />
  );
}
