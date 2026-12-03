import { motion } from 'motion/react';
import { BIRTHDAY_PERSON } from '../data/birthdayData';

export type CakeBlowPhase = 'lighting' | 'ready_to_blow' | 'blowing' | 'fireworks' | 'done';

interface RoyalBirthdayCakeProps {
  litCandles: number[];
  blownOutCandles: number[];
  phase: CakeBlowPhase;
  reducedMotion: boolean;
  onLightCandle: (idx: number) => void;
}

interface CandleSpot {
  idx: number;
  x: number;
  y: number;
  height: number;
}

// 8 evenly spaced candles on the flat top tier (x: 149..331, step 26)
const TOP_CANDLES: CandleSpot[] = Array.from({ length: 8 }, (_, i) => ({
  idx: i,
  x: 149 + i * 26,
  y: 118,
  height: 30,
}));

// 9 evenly spaced candles along the top edge of the flat bottom tier (x: 84..396, step 39)
const BOTTOM_CANDLES: CandleSpot[] = Array.from({ length: 9 }, (_, i) => ({
  idx: i + 8,
  x: 84 + i * 39,
  y: 220,
  height: 24,
}));

const ALL_CANDLES = [...TOP_CANDLES, ...BOTTOM_CANDLES];

// Harmonious pastel mix of pink, lavender, cream, and gold matching dark purple + gold theme
const CANDLE_PALETTE = [
  { body: 'url(#candle2DPink)', stripe: '#FFF1F6', top: '#FFE4EF', outline: '#9D174D' },
  { body: 'url(#candle2DLavender)', stripe: '#FAF5FF', top: '#F3E8FF', outline: '#6B21A8' },
  { body: 'url(#candle2DCream)', stripe: '#FBCFE8', top: '#FFFDF7', outline: '#B45309' },
  { body: 'url(#candle2DGold)', stripe: '#FFFBEB', top: '#FEF3C7', outline: '#92400E' },
];

// Piped scallops/pearls along the bottom tier base (x: 68..412)
const BOTTOM_SCALLOPS = Array.from({ length: 19 }, (_, i) => ({
  cx: 69 + i * 19,
  cy: 324,
  isGold: i % 3 === 1,
}));

// Piped pearls along the top tier border seam (x: 138..342)
const TOP_BORDER_PEARLS = Array.from({ length: 13 }, (_, i) => ({
  cx: 138 + i * 17,
  cy: 219,
  isGold: i % 2 === 1,
}));

// Gold sprinkles scattered neatly on both tiers
const GOLD_SPRINKLES = [
  { x: 152, y: 155, rot: 20 },
  { x: 188, y: 188, rot: -26 },
  { x: 292, y: 188, rot: 28 },
  { x: 326, y: 155, rot: -18 },
  { x: 88, y: 268, rot: 24 },
  { x: 136, y: 302, rot: -22 },
  { x: 342, y: 302, rot: 22 },
  { x: 386, y: 268, rot: -20 },
];

const TINY_DECOR_HEARTS = [
  { x: 148, y: 184, size: 5.2, color: '#F43F5E' },
  { x: 332, y: 184, size: 5.2, color: '#F43F5E' },
  { x: 102, y: 294, size: 6, color: '#FFE08A' },
  { x: 378, y: 294, size: 6, color: '#FFE08A' },
];

const RISING_AMBIENT_PARTICLES = [
  { type: 'sparkle', x: 38, y: 256, size: 8.5, delay: '0s', color: '#FFE08A' },
  { type: 'heart', x: 64, y: 162, size: 7.5, delay: '1.1s', color: '#F9A8D4' },
  { type: 'sparkle', x: 442, y: 252, size: 8.5, delay: '0.6s', color: '#FFE08A' },
  { type: 'heart', x: 416, y: 158, size: 7.5, delay: '1.9s', color: '#FBCFE8' },
  { type: 'sparkle', x: 112, y: 82, size: 7, delay: '2.3s', color: '#FFF7CC' },
  { type: 'sparkle', x: 368, y: 82, size: 7, delay: '1.4s', color: '#FFE08A' },
  { type: 'heart', x: 188, y: 36, size: 6.5, delay: '2.8s', color: '#F472B6' },
  { type: 'heart', x: 292, y: 36, size: 6.5, delay: '0.9s', color: '#FFE08A' },
];

const CELEBRATION_SPARKLES = [
  { dx: -160, dy: -70, delay: 0.04, size: 13, color: '#FFE08A' },
  { dx: -115, dy: -125, delay: 0.1, size: 11, color: '#F9A8D4' },
  { dx: -52, dy: -148, delay: 0.08, size: 12, color: '#FFF7CC' },
  { dx: 52, dy: -148, delay: 0.12, size: 12, color: '#FFE08A' },
  { dx: 115, dy: -124, delay: 0.06, size: 11, color: '#FBCFE8' },
  { dx: 160, dy: -68, delay: 0.14, size: 13, color: '#FFE08A' },
  { dx: -180, dy: 12, delay: 0.18, size: 10, color: '#C084FC' },
  { dx: 180, dy: 12, delay: 0.16, size: 10, color: '#C084FC' },
];

function CuteFlower({ cx, cy, petalColor }: { cx: number; cy: number; petalColor: string }) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={deg}
          cx={Math.cos((deg * Math.PI) / 180) * 4.2}
          cy={Math.sin((deg * Math.PI) / 180) * 4.2}
          r="3.2"
          fill={petalColor}
          stroke="#831843"
          strokeOpacity="0.45"
          strokeWidth="0.65"
        />
      ))}
      <circle cx="0" cy="0" r="2.6" fill="#FFE08A" stroke="#92400E" strokeWidth="0.6" />
    </g>
  );
}

function IllustratedStrawberry({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <path
        d="M-6.5 -2 C-6.5 -6.2 6.5 -6.2 6.5 -2 C6.2 3 2.4 6.5 0 7.2 C-2.4 6.5 -6.2 3 -6.5 -2 Z"
        fill="url(#cake2DStrawberry)"
        stroke="#881337"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <ellipse cx="-2.2" cy="-1.2" rx="1.4" ry="2.2" fill="#FFE4E6" opacity="0.72" />
      <circle cx="1.6" cy="0.3" r="0.55" fill="#FDE68A" />
      <circle cx="-0.4" cy="2.8" r="0.55" fill="#FDE68A" />
      <circle cx="2.3" cy="3" r="0.55" fill="#FDE68A" />
      <path
        d="M-4.6 -4.6 Q-1.8 -7.2 0 -4.8 Q1.8 -7.2 4.6 -4.6 Q1.6 -3.1 0 -4.3 Q-1.6 -3.1 -4.6 -4.6 Z"
        fill="#4ADE80"
        stroke="#166534"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function RoyalBirthdayCake({
  litCandles,
  blownOutCandles,
  phase,
  reducedMotion,
  onLightCandle,
}: RoyalBirthdayCakeProps) {
  const allLit = litCandles.length === 17;
  const isWarmGlowing = allLit && phase !== 'fireworks' && phase !== 'done';

  return (
    <div
      className="relative mx-auto select-none"
      style={{
        width: 'min(100%, clamp(10.5rem, 42dvh, 38rem))',
      }}
    >
      {/* Warm Glow Pulse behind cake when all 17 candles are lit */}
      {isWarmGlowing && (
        <div
          aria-hidden="true"
          className="animate-cake-warm-pulse absolute inset-2 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(253, 224, 138, 0.44) 0%, rgba(244, 114, 182, 0.2) 50%, transparent 74%)',
          }}
        />
      )}

      {/* Gentle flat 2D float & micro-breathe wrapper */}
      <div className={reducedMotion ? 'relative w-full' : 'relative w-full animate-cake-float'}>
        <svg
          viewBox="0 0 480 390"
          shapeRendering="geometricPrecision"
          className="w-full h-auto overflow-visible block"
          aria-label="Two-tier birthday cake with 17 interactive candles"
        >
          <defs>
            {/* Subtle Flat 2D Pastel Gradients */}
            <linearGradient id="cake2DTopTier" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FBCFE8" />
              <stop offset="55%" stopColor="#F9A8D4" />
              <stop offset="100%" stopColor="#F472B6" />
            </linearGradient>

            <linearGradient id="cake2DBottomTier" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="48%" stopColor="#F9A8D4" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>

            <linearGradient id="cake2DCreamDrip" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFDF9" />
              <stop offset="65%" stopColor="#FFF1F6" />
              <stop offset="100%" stopColor="#FCE7F3" />
            </linearGradient>

            <linearGradient id="cake2DGoldRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="28%" stopColor="#FFE08A" />
              <stop offset="52%" stopColor="#FFFBEB" />
              <stop offset="76%" stopColor="#F5B942" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>

            <linearGradient id="cake2DBadgeGold" x1="12%" y1="0%" x2="88%" y2="100%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="32%" stopColor="#FFE08A" />
              <stop offset="74%" stopColor="#F5B942" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>

            <linearGradient id="cake2DStrawberry" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="60%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#BE123C" />
            </linearGradient>

            {/* Candle Gradients */}
            <linearGradient id="candle2DPink" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="45%" stopColor="#FBCFE8" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <linearGradient id="candle2DLavender" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A855F7" />
              <stop offset="45%" stopColor="#E9D5FF" />
              <stop offset="100%" stopColor="#9333EA" />
            </linearGradient>
            <linearGradient id="candle2DCream" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="45%" stopColor="#FFFDF5" />
              <stop offset="100%" stopColor="#FCD34D" />
            </linearGradient>
            <linearGradient id="candle2DGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E0A52E" />
              <stop offset="45%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>

            {/* Candle Flame & Nearby Frosting Glow */}
            <radialGradient id="flame2DHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.92" />
              <stop offset="45%" stopColor="#FBBF24" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="frosting2DLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.58" />
              <stop offset="55%" stopColor="#FDE047" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="flame2DBody" x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#EA580C" />
              <stop offset="45%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
          </defs>

          {/* 1. Soft Flat Shadow Under Cake Stand */}
          <ellipse cx="240" cy="369" rx="188" ry="11" fill="#090216" opacity="0.52" />

          {/* 2. Flat 2D Pretty Pedestal Stand & Gold-Rimmed Plate */}
          <g>
            {/* Pedestal Foot */}
            <path
              d="M180 364 Q240 358 300 364 L308 370 H172 Z"
              fill="url(#cake2DGoldRim)"
              stroke="#78350F"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Pedestal Stem */}
            <path
              d="M218 338 H262 L274 363 H206 Z"
              fill="#F3E8FF"
              stroke="#7C2D67"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <rect x="228" y="340" width="8" height="21" rx="3" fill="#FFFFFF" opacity="0.48" />
            {/* Cake Plate Body & Gold Rim */}
            <rect
              x="34"
              y="326"
              width="412"
              height="13"
              rx="6.5"
              fill="url(#cake2DGoldRim)"
              stroke="#78350F"
              strokeWidth="1.5"
            />
            <line x1="48" y1="329" x2="432" y2="329" stroke="#FFFBEB" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
          </g>

          {/* 3. Bottom Tier (Rounded Flat 2D Pastel Pink & Cream Tier) */}
          <g>
            <rect
              x="60"
              y="220"
              width="360"
              height="106"
              rx="20"
              fill="url(#cake2DBottomTier)"
              stroke="#7C2D67"
              strokeWidth="1.75"
            />
            {/* Gentle Left Flat Highlight Strip */}
            <rect x="70" y="242" width="16" height="72" rx="8" fill="#FFFFFF" opacity="0.2" />

            {/* Wavy Cream Drip Along Top Edge of Bottom Tier */}
            <path
              d="M60 232 Q60 220 76 220 H404 Q420 220 420 232 L420 245 Q407 256 394 245 C382 235 376 266 363 266 C350 266 346 241 334 241 C321 241 317 271 304 271 C291 271 286 244 274 244 C261 244 256 273 242 273 C228 273 223 244 210 244 C197 244 192 270 179 270 C166 270 161 241 149 241 C136 241 131 266 118 266 C105 266 100 238 87 244 C76 249 68 252 60 244 Z"
              fill="url(#cake2DCreamDrip)"
              stroke="#9D174D"
              strokeOpacity="0.6"
              strokeWidth="1.35"
              strokeLinejoin="round"
            />
            {/* Glossy Highlight Pills on Bottom Tier Drips */}
            <path
              d="M116 254 v6 M177 258 v6 M240 260 v7 M302 258 v6 M361 254 v6"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.85"
            />

            {/* Centered Text on Bottom Tier: "Happy Birthday, Ayesha!" */}
            <text
              x="240"
              y="296"
              textAnchor="middle"
              className="font-display font-bold"
              fontSize="18.5"
              letterSpacing="0.02em"
              fill="#4A073E"
            >
              Happy Birthday, {BIRTHDAY_PERSON.shortName}!
            </text>

            {/* Piped Scallops & Gold Pearls Along Bottom Border */}
            {BOTTOM_SCALLOPS.map((p, i) => (
              <g key={i}>
                <circle
                  cx={p.cx}
                  cy={p.cy}
                  r={p.isGold ? 4.4 : 5.2}
                  fill={p.isGold ? '#FFE08A' : '#FFF5F8'}
                  stroke={p.isGold ? '#92400E' : '#9D174D'}
                  strokeOpacity="0.58"
                  strokeWidth="1.05"
                />
                <circle cx={p.cx - 1.3} cy={p.cy - 1.4} r="1.3" fill="#FFFFFF" opacity="0.85" />
              </g>
            ))}
          </g>

          {/* 4. Top Tier (Rounded Flat 2D Pastel Pink Tier) */}
          <g>
            {/* Subtle contact shadow cast onto bottom tier */}
            <rect x="132" y="218" width="216" height="6" rx="3" fill="#701A55" opacity="0.22" />

            <rect
              x="130"
              y="118"
              width="220"
              height="102"
              rx="18"
              fill="url(#cake2DTopTier)"
              stroke="#7C2D67"
              strokeWidth="1.75"
            />
            {/* Gentle Left Flat Highlight Strip */}
            <rect x="139" y="138" width="13" height="68" rx="6.5" fill="#FFFFFF" opacity="0.24" />

            {/* Wavy Cream Drip Along Top Edge of Top Tier */}
            <path
              d="M130 131 Q130 118 146 118 H334 Q350 118 350 131 L350 140 Q339 149 329 141 C320 134 316 156 306 156 C296 156 293 137 284 137 C274 137 270 159 260 159 C250 159 246 138 237 138 C227 138 224 159 214 159 C204 159 200 137 190 137 C180 137 177 156 167 156 C157 156 153 135 144 140 C138 143 133 144 130 140 Z"
              fill="url(#cake2DCreamDrip)"
              stroke="#9D174D"
              strokeOpacity="0.6"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            {/* Glossy Highlight Pills on Top Tier Drips */}
            <path
              d="M165 146 v5 M212 149 v5 M258 149 v5 M304 146 v5"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.88"
            />

            {/* Centered Text on Top Tier: "Sweet 17 · Meow" */}
            <text
              x="240"
              y="174"
              textAnchor="middle"
              className="font-display font-bold"
              fontSize="14.5"
              letterSpacing="0.05em"
              fill="#4A073E"
            >
              Sweet 17 · {BIRTHDAY_PERSON.nickname}
            </text>

            {/* Piped Pearls Along Seam Between Tiers */}
            {TOP_BORDER_PEARLS.map((p, i) => (
              <g key={i}>
                <circle
                  cx={p.cx}
                  cy={p.cy}
                  r={p.isGold ? 3.8 : 4.4}
                  fill={p.isGold ? '#FFE08A' : '#FFF5F8'}
                  stroke={p.isGold ? '#92400E' : '#9D174D'}
                  strokeOpacity="0.55"
                  strokeWidth="1"
                />
                <circle cx={p.cx - 1.1} cy={p.cy - 1.1} r="1.1" fill="#FFFFFF" opacity="0.85" />
              </g>
            ))}
          </g>

          {/* 5. Little Flowers, Illustrated Strawberries, Gold Sprinkles & Tiny Hearts */}
          <IllustratedStrawberry cx={92} cy={214} scale={0.95} />
          <IllustratedStrawberry cx={388} cy={214} scale={0.95} />

          <CuteFlower cx={164} cy={196} petalColor="#FFF1F6" />
          <CuteFlower cx={316} cy={196} petalColor="#F3E8FF" />
          <CuteFlower cx={88} cy={292} petalColor="#F3E8FF" />
          <CuteFlower cx={392} cy={292} petalColor="#FFF1F6" />

          {GOLD_SPRINKLES.map((sp, i) => (
            <rect
              key={i}
              x={sp.x}
              y={sp.y}
              width="6"
              height="2.2"
              rx="1.1"
              fill="#FFE08A"
              stroke="#92400E"
              strokeOpacity="0.45"
              strokeWidth="0.5"
              transform={`rotate(${sp.rot} ${sp.x + 3} ${sp.y + 1.1})`}
            />
          ))}

          {TINY_DECOR_HEARTS.map((h, i) => (
            <path
              key={i}
              d={`M${h.x} ${h.y + h.size * 0.55}l-${h.size * 0.14}-${h.size * 0.12}C${h.x - h.size * 0.6} ${h.y + h.size * 0.08} ${h.x - h.size * 0.85} ${h.y - h.size * 0.22} ${h.x - h.size * 0.85} ${h.y - h.size * 0.52}a${h.size * 0.45} ${h.size * 0.45} 0 0 1 ${h.size * 0.85}-${h.size * 0.28}a${h.size * 0.45} ${h.size * 0.45} 0 0 1 ${h.size * 0.85} ${h.size * 0.28}c0 ${h.size * 0.3}-${h.size * 0.25} ${h.size * 0.6}-${h.size * 0.71} ${h.size * 0.95}z`}
              fill={h.color}
              stroke="#831843"
              strokeOpacity="0.45"
              strokeWidth="0.6"
            />
          ))}

          {/* 6. Glossy Golden "17" Badge Above the Cake with Small Shine */}
          <g>
            {/* Outer Badge Pill with Gold Rim */}
            <rect
              x="208"
              y="18"
              width="64"
              height="36"
              rx="18"
              fill="url(#cake2DBadgeGold)"
              stroke="#78350F"
              strokeWidth="1.6"
            />
            {/* Inner delicate rim */}
            <rect
              x="211.5"
              y="21.5"
              width="57"
              height="29"
              rx="14.5"
              fill="none"
              stroke="#FFFBEB"
              strokeOpacity="0.65"
              strokeWidth="1"
            />
            {/* Small Glossy Shine on Upper-Left Edge */}
            <path
              d="M219 26.5 Q229 22 246 23"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.88"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle cx="261" cy="26" r="1.7" fill="#FFFFFF" opacity="0.9" />
            <text
              x="240"
              y="43"
              textAnchor="middle"
              className="font-display font-bold"
              fontSize="21"
              fill="#3B0734"
            >
              17
            </text>
          </g>

          {/* 7. All 17 Evenly Spaced 2D Illustrated Candles */}
          {ALL_CANDLES.map((c) => {
            const isLit = litCandles.includes(c.idx);
            const isBlown = blownOutCandles.includes(c.idx);
            const isWindy = phase === 'blowing' && isLit && !isBlown;
            const style = CANDLE_PALETTE[c.idx % CANDLE_PALETTE.length];
            return (
              <Candle2DSvg
                key={c.idx}
                spot={c}
                palette={style}
                isLit={isLit}
                isBlown={isBlown}
                isWindy={isWindy}
                reducedMotion={reducedMotion}
              />
            );
          })}

          {/* 8. Slow Rising Tiny Gold Sparkles & Small Hearts Around the Cake */}
          <g pointerEvents="none">
            {RISING_AMBIENT_PARTICLES.map((item, i) => (
              <g
                key={i}
                className="animate-cake-particle"
                style={{
                  animationDelay: item.delay,
                  transformOrigin: `${item.x}px ${item.y}px`,
                }}
              >
                {item.type === 'sparkle' ? (
                  <path
                    d={`M${item.x} ${item.y - item.size}L${item.x + item.size * 0.28} ${item.y - item.size * 0.28}L${item.x + item.size} ${item.y}L${item.x + item.size * 0.28} ${item.y + item.size * 0.28}L${item.x} ${item.y + item.size}L${item.x - item.size * 0.28} ${item.y + item.size * 0.28}L${item.x - item.size} ${item.y}L${item.x - item.size * 0.28} ${item.y - item.size * 0.28}Z`}
                    fill={item.color}
                  />
                ) : (
                  <path
                    d={`M${item.x} ${item.y + item.size * 0.6}l-${item.size * 0.14}-${item.size * 0.12}C${item.x - item.size * 0.62} ${item.y + item.size * 0.1} ${item.x - item.size * 0.9} ${item.y - item.size * 0.2} ${item.x - item.size * 0.9} ${item.y - item.size * 0.55}a${item.size * 0.48} ${item.size * 0.48} 0 0 1 ${item.size * 0.9}-${item.size * 0.3}a${item.size * 0.48} ${item.size * 0.48} 0 0 1 ${item.size * 0.9} ${item.size * 0.3}c0 ${item.size * 0.35}-${item.size * 0.28} ${item.size * 0.65}-${item.size * 0.76} ${item.size * 1.03}z`}
                    fill={item.color}
                    opacity="0.9"
                  />
                )}
              </g>
            ))}
          </g>

          {/* 9. Celebration Sparkles Burst When All 17 Candles Are Lit */}
          {allLit && !reducedMotion && (
            <g pointerEvents="none">
              {CELEBRATION_SPARKLES.map((sp, i) => (
                <motion.g
                  key={i}
                  initial={{ x: 240, y: 168, scale: 0.2, opacity: 0 }}
                  animate={{
                    x: 240 + sp.dx,
                    y: 168 + sp.dy,
                    scale: [0.2, 1.25, 0.2],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 1.05,
                    delay: sp.delay,
                    ease: 'easeOut',
                  }}
                >
                  <path
                    d={`M0 ${-sp.size / 2}L${sp.size * 0.16} ${-sp.size * 0.16}L${sp.size / 2} 0L${sp.size * 0.16} ${sp.size * 0.16}L0 ${sp.size / 2}L${-sp.size * 0.16} ${sp.size * 0.16}L${-sp.size / 2} 0L${-sp.size * 0.16} ${-sp.size * 0.16}Z`}
                    fill={sp.color}
                  />
                </motion.g>
              ))}
            </g>
          )}
        </svg>

        {/* Accessible Percentage-Aligned Tap Targets Over All 17 Candles */}
        {ALL_CANDLES.map((c) => {
          const isLit = litCandles.includes(c.idx);
          const isBlown = blownOutCandles.includes(c.idx);
          const leftPct = (c.x / 480) * 100;
          const topPct = ((c.y - c.height * 0.65) / 390) * 100;

          return (
            <button
              key={c.idx}
              type="button"
              onClick={() => onLightCandle(c.idx)}
              disabled={phase !== 'lighting' || isLit}
              aria-label={
                isBlown
                  ? `Candle ${c.idx + 1} blown out`
                  : isLit
                  ? `Candle ${c.idx + 1} lit`
                  : `Light candle ${c.idx + 1}`
              }
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="group absolute w-11 h-11 min-w-[44px] min-h-[44px] sm:w-12 sm:h-14 touch-manipulation rounded-full cursor-pointer disabled:pointer-events-none disabled:cursor-default bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/90"
            />
          );
        })}
      </div>
    </div>
  );
}

interface Candle2DSvgProps {
  spot: CandleSpot;
  palette: { body: string; stripe: string; top: string; outline: string };
  isLit: boolean;
  isBlown: boolean;
  isWindy: boolean;
  reducedMotion: boolean;
}

function Candle2DSvg({
  spot,
  palette,
  isLit,
  isBlown,
  isWindy,
  reducedMotion,
}: Candle2DSvgProps) {
  const { x, y, height } = spot;
  const w = 9.5;
  const halfW = w / 2;
  const topY = y - height;

  return (
    <g>
      {/* Soft warm glow on frosting nearby when lit */}
      {isLit && !isBlown && (
        <ellipse
          cx={x}
          cy={y + 2}
          rx={22}
          ry={7.5}
          fill="url(#frosting2DLight)"
          pointerEvents="none"
        />
      )}

      {/* Flat 2D Candle Body with Rounded Top & Thin Darker Outline */}
      <rect
        x={x - halfW}
        y={topY}
        width={w}
        height={height}
        rx="2.6"
        fill={palette.body}
        stroke={palette.outline}
        strokeOpacity="0.65"
        strokeWidth="1.05"
      />

      {/* Pastel Diagonal Stripes */}
      <path
        d={`M${x - halfW + 1} ${topY + 8} L${x + halfW - 1} ${topY + 4} M${x - halfW + 1} ${topY + 16} L${x + halfW - 1} ${topY + 12}`}
        stroke={palette.stripe}
        strokeOpacity="0.72"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Crisp Small Highlight Line */}
      <line
        x1={x - halfW + 2.1}
        y1={topY + 2.2}
        x2={x - halfW + 2.1}
        y2={y - 2}
        stroke="#FFFFFF"
        strokeOpacity="0.72"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Visible Braided Wick */}
      <line
        x1={x}
        y1={topY}
        x2={x}
        y2={topY - 5.5}
        stroke={isLit && !isBlown ? '#FDE68A' : '#4C1D95'}
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Animated Teardrop Flame + Warm Inner Glow */}
      {isLit && !isBlown && (
        <g pointerEvents="none">
          <circle cx={x} cy={topY - 12} r="15" fill="url(#flame2DHalo)" />

          <g
            className={
              isWindy
                ? 'animate-flame-wind'
                : reducedMotion
                ? undefined
                : 'animate-cake-flame'
            }
            style={{ transformOrigin: `${x}px ${topY - 5}px` }}
          >
            <path
              d={`M${x} ${topY - 20.5} C${x + 4.4} ${topY - 14.5} ${x + 4.8} ${topY - 8.5} ${x} ${topY - 5.2} C${x - 4.8} ${topY - 8.5} ${x - 4.4} ${topY - 14.5} ${x} ${topY - 20.5} Z`}
              fill="url(#flame2DBody)"
            />
            <path
              d={`M${x} ${topY - 16} C${x + 2.2} ${topY - 12} ${x + 2.4} ${topY - 8.2} ${x} ${topY - 6.2} C${x - 2.4} ${topY - 8.2} ${x - 2.2} ${topY - 12} ${x} ${topY - 16} Z`}
              fill="#FFFBEB"
            />
          </g>
        </g>
      )}

      {/* Gentle Smoke Puff When Blown Out */}
      {isBlown && (
        <g
          className="animate-smoke-rise"
          style={{ transformOrigin: `${x}px ${topY - 7}px` }}
          pointerEvents="none"
        >
          <circle cx={x} cy={topY - 10} r="3.1" fill="#E2E8F0" opacity="0.55" />
          <circle cx={x + 2} cy={topY - 16} r="2.1" fill="#F8FAFC" opacity="0.38" />
        </g>
      )}
    </g>
  );
}
