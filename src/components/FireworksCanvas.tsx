import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { audioEngine } from '../utils/audioEngine';

export interface FireworksHandle {
  launchBurst: (count?: number) => void;
  launchConfetti: (count?: number) => void;
  launchCakeShow: (durationMs?: number, onComplete?: () => void) => void;
  launchFinaleOverlayShow: (durationMs?: number) => void;
  stopOverlayShow: () => void;
}

interface Spark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  alphaMax: number;
  decay: number;
  size: number;
  type: 'firework' | 'confetti' | 'glitter' | 'trail';
  rotation: number;
  rotSpeed: number;
}

interface Rocket {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  shape: 'round' | 'heart' | 'star';
  alphaMax: number;
}

interface CanvasBalloon {
  x: number;
  y: number;
  vy: number;
  swayPhase: number;
  colorTop: string;
  colorBottom: string;
  radius: number;
  alpha: number;
}

const PALETTE = ['#F472B6', '#FDE68A', '#C084FC', '#60A5FA', '#FFFFFF', '#FB7185', '#A78BFA'];
const CAKE_SHOW_COLORS = ['#F472B6', '#FDE68A', '#C084FC', '#60A5FA', '#FFFFFF'];

interface FireworksCanvasProps {
  continuous?: boolean;
}

export const FireworksCanvas = forwardRef<FireworksHandle, FireworksCanvasProps>(
  ({ continuous = false }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const sparksRef = useRef<Spark[]>([]);
    const rocketsRef = useRef<Rocket[]>([]);
    const showTextRef = useRef<{ active: boolean; startTime: number; durationMs: number }>({
      active: false,
      startTime: 0,
      durationMs: 9000,
    });
    const balloonsRef = useRef<CanvasBalloon[]>([]);
    const showTimersRef = useRef<number[]>([]);
    const overlayTimersRef = useRef<number[]>([]);
    const overlayEndTimerRef = useRef<number | null>(null);
    const [behindContent, setBehindContent] = useState(false);
    const [overlayActive, setOverlayActive] = useState(false);

    const pushSpark = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      color: string,
      size = 2.5,
      decay = 0.014,
      alphaMax = 1,
      type: Spark['type'] = 'firework'
    ) => {
      // Soft cap for lag-free mobile rendering during rapid multi-tap shows
      if (sparksRef.current.length > 950) {
        sparksRef.current.splice(0, sparksRef.current.length - 850);
      }
      sparksRef.current.push({
        x,
        y,
        px: x,
        py: y,
        vx,
        vy,
        color,
        alpha: 1,
        alphaMax,
        decay,
        size,
        type,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: 0.08,
      });
    };

    const spawnRoundBurst = (
      cx: number,
      cy: number,
      colors = PALETTE,
      amount = 46,
      alphaMax = 1
    ) => {
      const vpScale = Math.min(1.45, Math.max(1, window.innerWidth / 1500));
      const baseColor = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < amount; i++) {
        const angle = (Math.PI * 2 * i) / amount + (Math.random() - 0.5) * 0.18;
        const speed = (2.1 + Math.random() * 4.8) * vpScale;
        pushSpark(
          cx,
          cy,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          Math.random() > 0.3 ? baseColor : colors[Math.floor(Math.random() * colors.length)],
          (2.2 + Math.random() * 2.2) * vpScale,
          0.012 + Math.random() * 0.01,
          alphaMax
        );
      }
    };

    const spawnHeartBurst = (
      cx: number,
      cy: number,
      colors = CAKE_SHOW_COLORS,
      points = 44,
      alphaMax = 1
    ) => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const scale = 0.24 + Math.random() * 0.08;
      for (let i = 0; i < points; i++) {
        const t = (Math.PI * 2 * i) / points;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        pushSpark(
          cx,
          cy,
          hx * scale,
          hy * scale,
          Math.random() > 0.25 ? color : '#FFFFFF',
          2.5 + Math.random() * 1.5,
          0.011 + Math.random() * 0.008,
          alphaMax
        );
      }
    };

    const spawnStarBurst = (
      cx: number,
      cy: number,
      colors = CAKE_SHOW_COLORS,
      points = 45,
      alphaMax = 1
    ) => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < points; i++) {
        const angle = (Math.PI * 2 * i) / points;
        // 5-pointed star radius modulation
        const starFactor = 0.55 + 0.55 * Math.abs(Math.cos(2.5 * angle));
        const speed = (2.6 + Math.random() * 1.2) * starFactor * 1.65;
        pushSpark(
          cx,
          cy,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          Math.random() > 0.2 ? color : '#FDE68A',
          2.4 + Math.random() * 1.8,
          0.012 + Math.random() * 0.008,
          alphaMax
        );
      }
    };

    const spawnGlitter = (count = 24, alphaMax = 0.95) => {
      const w = window.innerWidth;
      for (let i = 0; i < count; i++) {
        sparksRef.current.push({
          x: Math.random() * w,
          y: -10 - Math.random() * 80,
          px: 0,
          py: 0,
          vx: (Math.random() - 0.5) * 1.1,
          vy: 1.2 + Math.random() * 1.9,
          color: CAKE_SHOW_COLORS[Math.floor(Math.random() * CAKE_SHOW_COLORS.length)],
          alpha: 0.95,
          alphaMax,
          decay: 0.006 + Math.random() * 0.004,
          size: 1.6 + Math.random() * 2.1,
          type: 'glitter',
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: 0.08,
        });
      }
    };

    const spawnConfetti = (count = 85) => {
      const w = window.innerWidth;
      for (let i = 0; i < count; i++) {
        sparksRef.current.push({
          x: Math.random() * w,
          y: -15 - Math.random() * 140,
          px: 0,
          py: 0,
          vx: (Math.random() - 0.5) * 3.4,
          vy: 2.0 + Math.random() * 3.4,
          color: CAKE_SHOW_COLORS[Math.floor(Math.random() * CAKE_SHOW_COLORS.length)],
          alpha: 1,
          alphaMax: 1,
          decay: 0.0042 + Math.random() * 0.0038,
          size: 5 + Math.random() * 4.5,
          type: 'confetti',
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.16,
        });
      }
    };

    const spawnBalloons = (count = 7) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const balloonColors = [
        ['#FBCFE8', '#F472B6'],
        ['#FDE68A', '#F59E0B'],
        ['#DDD6FE', '#A855F7'],
        ['#BFDBFE', '#60A5FA'],
        ['#FFFFFF', '#E9D5FF'],
      ];
      for (let i = 0; i < count; i++) {
        const pair = balloonColors[i % balloonColors.length];
        balloonsRef.current.push({
          x: w * (0.08 + Math.random() * 0.84),
          y: h + 40 + Math.random() * 120,
          vy: 1.05 + Math.random() * 0.75,
          swayPhase: Math.random() * Math.PI * 2,
          colorTop: pair[0],
          colorBottom: pair[1],
          radius: 15 + Math.random() * 8,
          alpha: 0.88,
        });
      }
    };

    const spawnOverlayRocket = (shape: Rocket['shape']) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const startX = w * (0.14 + Math.random() * 0.72);
      const startY = h + 12;
      const targetX = Math.max(40, Math.min(w - 40, startX + (Math.random() - 0.5) * w * 0.24));
      const targetY = h * (0.12 + Math.random() * 0.36);

      const frames = 32 + Math.random() * 12;
      const gravity = 0.14;
      const vx = (targetX - startX) / frames;
      const vy = (targetY - startY - 0.5 * gravity * frames * frames) / frames;

      rocketsRef.current.push({
        x: startX,
        y: startY,
        px: startX,
        py: startY,
        vx,
        vy,
        targetY,
        color: CAKE_SHOW_COLORS[Math.floor(Math.random() * CAKE_SHOW_COLORS.length)],
        shape,
        alphaMax: 0.68,
      });

      audioEngine.playFireworkWhoosh();
    };

    const stopOverlayShow = () => {
      overlayTimersRef.current.forEach((id) => window.clearTimeout(id));
      overlayTimersRef.current = [];
      if (overlayEndTimerRef.current !== null) {
        window.clearTimeout(overlayEndTimerRef.current);
        overlayEndTimerRef.current = null;
      }
      rocketsRef.current = [];
      setOverlayActive(false);
      audioEngine.restoreBackgroundMusic();
    };

    useImperativeHandle(ref, () => ({
      launchBurst: (count = 3) => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => {
            spawnRoundBurst(
              w * (0.18 + Math.random() * 0.64),
              h * (0.16 + Math.random() * 0.36)
            );
          }, i * 190);
        }
      },
      launchConfetti: (count = 90) => {
        spawnConfetti(count);
      },
      launchCakeShow: (durationMs = 9000, onComplete) => {
        // Clear any previous show timers
        showTimersRef.current.forEach((id) => window.clearTimeout(id));
        showTimersRef.current = [];

        setOverlayActive(false);
        setBehindContent(true);
        showTextRef.current = {
          active: true,
          startTime: performance.now(),
          durationMs,
        };

        spawnBalloons(7);
        spawnConfetti(75);
        spawnGlitter(35);

        const launchMulti = (wave: number) => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          const shapes = ['round', 'heart', 'star'] as const;
          const burstsInWave = wave % 2 === 0 ? 2 : 3;

          for (let b = 0; b < burstsInWave; b++) {
            const delay = b * 140;
            const tid = window.setTimeout(() => {
              const cx = w * (0.12 + Math.random() * 0.76);
              const cy = h * (0.14 + Math.random() * 0.38);
              const shape = shapes[(wave + b) % shapes.length];
              if (shape === 'heart') {
                spawnHeartBurst(cx, cy);
              } else if (shape === 'star') {
                spawnStarBurst(cx, cy);
              } else {
                spawnRoundBurst(cx, cy, CAKE_SHOW_COLORS, 48);
              }
            }, delay);
            showTimersRef.current.push(tid);
          }
          spawnGlitter(18);
          if (wave % 2 === 0) spawnConfetti(26);
        };

        // Launch waves across the first ~6.8 seconds, then let particles slowly fade to 9s
        const waveTimes = [0, 650, 1300, 2000, 2700, 3450, 4200, 4950, 5750, 6550];
        waveTimes.forEach((timeMs, idx) => {
          const tid = window.setTimeout(() => launchMulti(idx), timeMs);
          showTimersRef.current.push(tid);
        });

        const endTid = window.setTimeout(() => {
          showTextRef.current.active = false;
          balloonsRef.current = [];
          setBehindContent(false);
          onComplete?.();
        }, durationMs);
        showTimersRef.current.push(endTid);
      },
      launchFinaleOverlayShow: (durationMs = 7200) => {
        audioEngine.prepareFromUserGesture();
        audioEngine.duckBackgroundMusic(durationMs);

        setBehindContent(false);
        setOverlayActive(true);

        const shapes: Array<Rocket['shape']> = ['round', 'heart', 'star'];
        const waveTimes = [0, 420, 920, 1500, 2120, 2780, 3450, 4150, 4850, 5450];

        waveTimes.forEach((waveMs, waveIdx) => {
          const rocketsInWave = waveIdx % 2 === 0 ? 2 : 3;
          for (let r = 0; r < rocketsInWave; r++) {
            const tid = window.setTimeout(() => {
              const shape = shapes[(waveIdx + r) % shapes.length];
              spawnOverlayRocket(shape);
            }, waveMs + r * 150);
            overlayTimersRef.current.push(tid);
          }

          const glitterTid = window.setTimeout(() => {
            spawnGlitter(14, 0.66);
          }, waveMs + 420);
          overlayTimersRef.current.push(glitterTid);
        });

        if (overlayEndTimerRef.current !== null) {
          window.clearTimeout(overlayEndTimerRef.current);
        }
        overlayEndTimerRef.current = window.setTimeout(() => {
          overlayEndTimerRef.current = null;
          setOverlayActive(false);
        }, durationMs);
      },
      stopOverlayShow,
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 3);

      const applyResolution = () => {
        if (!canvas) return;
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 3);
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
      };

      applyResolution();

      let orientationTimer: number | null = null;
      const handleResize = () => {
        applyResolution();
      };
      const handleOrientationChange = () => {
        applyResolution();
        if (orientationTimer !== null) window.clearTimeout(orientationTimer);
        orientationTimer = window.setTimeout(applyResolution, 120);
      };
      window.addEventListener('resize', handleResize);
      window.addEventListener('orientationchange', handleOrientationChange);

      let continuousTimer: number | null = null;
      if (continuous && !prefersReduced) {
        spawnConfetti(90);
        spawnRoundBurst(width * 0.3, height * 0.25);
        spawnHeartBurst(width * 0.7, height * 0.25);
        continuousTimer = window.setInterval(() => {
          const cx = width * (0.15 + Math.random() * 0.7);
          const cy = height * (0.15 + Math.random() * 0.38);
          if (Math.random() > 0.65) {
            spawnHeartBurst(cx, cy);
          } else {
            spawnRoundBurst(cx, cy);
          }
          if (Math.random() > 0.35) {
            spawnConfetti(28);
          }
        }, 1250);
      }

      let rafId = 0;
      const loop = (now: number) => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        // Draw floating balloons if active
        const bList = balloonsRef.current;
        for (let i = bList.length - 1; i >= 0; i--) {
          const b = bList[i];
          b.y -= b.vy;
          b.swayPhase += 0.03;
          b.x += Math.sin(b.swayPhase) * 0.45;
          if (showTextRef.current.active) {
            const elapsed = now - showTextRef.current.startTime;
            if (elapsed > showTextRef.current.durationMs - 1800) {
              b.alpha = Math.max(0, b.alpha - 0.015);
            }
          }
          ctx.save();
          ctx.globalAlpha = b.alpha;
          const grad = ctx.createRadialGradient(
            b.x - b.radius * 0.3,
            b.y - b.radius * 0.3,
            2,
            b.x,
            b.y,
            b.radius * 1.2
          );
          grad.addColorStop(0, b.colorTop);
          grad.addColorStop(1, b.colorBottom);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, b.radius * 0.85, b.radius, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y + b.radius);
          ctx.quadraticCurveTo(b.x - 4, b.y + b.radius + 14, b.x + 2, b.y + b.radius + 26);
          ctx.stroke();
          ctx.restore();

          if (b.y < -80 || b.alpha <= 0) {
            bList.splice(i, 1);
          }
        }

        // Draw rising rockets & emit sparkle trails
        const rList = rocketsRef.current;
        for (let i = rList.length - 1; i >= 0; i--) {
          const r = rList[i];
          r.px = r.x;
          r.py = r.y;
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.14;

          // Emit 2 luminous sparkle trail particles behind rocket
          for (let t = 0; t < 2; t++) {
            pushSpark(
              r.x + (Math.random() - 0.5) * 3,
              r.y + (Math.random() - 0.5) * 3,
              (Math.random() - 0.5) * 0.65,
              0.4 + Math.random() * 0.9,
              Math.random() > 0.35 ? '#FDE68A' : r.color,
              1.6 + Math.random() * 1.1,
              0.036,
              r.alphaMax * 0.85,
              'trail'
            );
          }

          // Draw rising rocket head with soft glow
          ctx.save();
          ctx.globalAlpha = r.alphaMax * 0.4;
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 4.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(r.px, r.py);
          ctx.lineTo(r.x, r.y);
          ctx.stroke();

          ctx.globalAlpha = r.alphaMax;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (r.vy >= 0 || r.y <= r.targetY) {
            const burstCount = window.innerWidth < 640 ? 38 : 48;
            if (r.shape === 'heart') {
              spawnHeartBurst(r.x, r.y, CAKE_SHOW_COLORS, burstCount - 4, r.alphaMax);
            } else if (r.shape === 'star') {
              spawnStarBurst(r.x, r.y, CAKE_SHOW_COLORS, burstCount - 2, r.alphaMax);
            } else {
              spawnRoundBurst(r.x, r.y, CAKE_SHOW_COLORS, burstCount, r.alphaMax);
            }
            spawnGlitter(8, r.alphaMax * 0.9);
            audioEngine.playFireworkBurst();
            rList.splice(i, 1);
          }
        }

        // Draw soft fading-in "Happy Birthday Ayesha" text during cake show
        if (showTextRef.current.active) {
          const elapsed = now - showTextRef.current.startTime;
          const dur = showTextRef.current.durationMs;
          let textAlpha = 1;
          if (elapsed < 1200) {
            textAlpha = elapsed / 1200;
          } else if (elapsed > dur - 1800) {
            textAlpha = Math.max(0, (dur - elapsed) / 1800);
          }

          ctx.save();
          ctx.globalAlpha = textAlpha * 0.92;
          const fontSize = Math.min(82, Math.max(24, Math.floor(width * 0.045)));
          ctx.font = `700 ${fontSize}px 'Fraunces', 'Great Vibes', Georgia, serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FDE68A';
          ctx.shadowBlur = 22;
          ctx.shadowColor = 'rgba(244, 114, 182, 0.85)';
          ctx.fillText('Happy Birthday Ayesha', width / 2, Math.max(92, height * 0.14));
          ctx.restore();
        }

        // Draw sparks, trails, glitter, and confetti
        const list = sparksRef.current;
        for (let i = list.length - 1; i >= 0; i--) {
          const s = list[i];
          s.px = s.x;
          s.py = s.y;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha -= s.decay;

          const effectiveAlpha = Math.max(0, s.alpha) * s.alphaMax;

          if (s.type === 'firework' || s.type === 'trail') {
            s.vx *= s.type === 'trail' ? 0.95 : 0.982;
            s.vy = s.vy * (s.type === 'trail' ? 0.95 : 0.982) + (s.type === 'trail' ? 0.03 : 0.055);
            ctx.save();
            // Soft outer glow halo (fast on mobile & translucent so underlying text stays readable)
            ctx.globalAlpha = effectiveAlpha * 0.28;
            ctx.strokeStyle = s.color;
            ctx.lineWidth = s.size * 2.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(s.px, s.py);
            ctx.lineTo(s.x, s.y);
            ctx.stroke();

            // Crisp bright inner trail
            ctx.globalAlpha = effectiveAlpha * 0.88;
            ctx.strokeStyle = s.color;
            ctx.lineWidth = s.size * 0.85;
            ctx.beginPath();
            ctx.moveTo(s.px, s.py);
            ctx.lineTo(s.x, s.y);
            ctx.stroke();

            // Luminous pinpoint tip
            ctx.globalAlpha = effectiveAlpha * 0.9;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * 0.48, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (s.type === 'glitter') {
            s.rotation += s.rotSpeed;
            const twinkle = 0.5 + 0.5 * Math.sin(s.rotation * 2);
            const gAlpha = effectiveAlpha * twinkle;
            ctx.save();
            ctx.globalAlpha = gAlpha * 0.35;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * 2.1, 0, Math.PI * 2);
            ctx.fill();

            ctx.globalAlpha = gAlpha;
            ctx.fillStyle = s.color;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            s.rotation += s.rotSpeed;
            s.vx += Math.sin(s.y * 0.02) * 0.04;
            ctx.save();
            ctx.globalAlpha = effectiveAlpha;
            ctx.translate(s.x, s.y);
            ctx.rotate(s.rotation);
            ctx.fillStyle = s.color;
            ctx.fillRect(-s.size * 0.5, -s.size * 0.28, s.size, s.size * 0.56);
            ctx.restore();
          }

          if (s.alpha <= 0 || s.y > height + 40) {
            list.splice(i, 1);
          }
        }
        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);

      return () => {
        cancelAnimationFrame(rafId);
        if (continuousTimer !== null) window.clearInterval(continuousTimer);
        if (orientationTimer !== null) window.clearTimeout(orientationTimer);
        showTimersRef.current.forEach((id) => window.clearTimeout(id));
        overlayTimersRef.current.forEach((id) => window.clearTimeout(id));
        if (overlayEndTimerRef.current !== null) {
          window.clearTimeout(overlayEndTimerRef.current);
        }
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('orientationchange', handleOrientationChange);
      };
    }, [continuous]);

    const zIndexClass = behindContent ? 'z-[5]' : overlayActive ? 'z-[9999]' : 'z-40';

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`fixed inset-0 w-full h-full pointer-events-none ${zIndexClass}`}
      />
    );
  }
);

FireworksCanvas.displayName = 'FireworksCanvas';
