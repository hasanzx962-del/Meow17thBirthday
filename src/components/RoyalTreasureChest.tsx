import { motion } from 'motion/react';

interface RoyalTreasureChestProps {
  isHovered: boolean;
  isPressed: boolean;
  isOpening: boolean;
  reducedMotion: boolean;
}

const LOCK_SPARKLES = [
  { x: 140, y: 124, size: 5.5, delay: '0s', color: '#FFE08A' },
  { x: 129, y: 127, size: 4, delay: '0.7s', color: '#FBCFE8' },
  { x: 151, y: 126, size: 4.5, delay: '1.35s', color: '#FFF7CC' },
  { x: 135, y: 120, size: 3.5, delay: '2.05s', color: '#FFE08A' },
];

const BURST_COINS = [
  { id: 'c1', dx: -68, dy: -94, rot: -210, delay: 0.08, scale: 1 },
  { id: 'c2', dx: -24, dy: -116, rot: 170, delay: 0.14, scale: 0.9 },
  { id: 'c3', dx: 26, dy: -118, rot: -165, delay: 0.1, scale: 1.05 },
  { id: 'c4', dx: 70, dy: -90, rot: 220, delay: 0.18, scale: 0.92 },
  { id: 'c5', dx: 0, dy: -128, rot: 140, delay: 0.05, scale: 0.85 },
];

const BURST_GEMS = [
  { id: 'g1', dx: -48, dy: -104, rot: -28, delay: 0.12, fill: '#FB7185', rim: '#FFE4E6' },
  { id: 'g2', dx: 48, dy: -106, rot: 30, delay: 0.16, fill: '#38BDF8', rim: '#E0F2FE' },
  { id: 'g3', dx: -84, dy: -72, rot: -42, delay: 0.22, fill: '#C084FC', rim: '#F3E8FF' },
  { id: 'g4', dx: 84, dy: -74, rot: 40, delay: 0.2, fill: '#FFE08A', rim: '#FFFBEB' },
];

const BURST_SPARKLES = [
  { id: 's1', dx: -76, dy: -82, delay: 0.04, size: 11, color: '#FFE08A' },
  { id: 's2', dx: -36, dy: -124, delay: 0.1, size: 13, color: '#FFF7CC' },
  { id: 's3', dx: 8, dy: -136, delay: 0.06, size: 12, color: '#F9A8D4' },
  { id: 's4', dx: 44, dy: -120, delay: 0.12, size: 13, color: '#FFE08A' },
  { id: 's5', dx: 78, dy: -84, delay: 0.08, size: 11, color: '#BAE6FD' },
  { id: 's6', dx: -56, dy: -58, delay: 0.18, size: 9, color: '#FBCFE8' },
  { id: 's7', dx: 58, dy: -60, delay: 0.2, size: 9, color: '#FFF7CC' },
  { id: 's8', dx: -14, dy: -96, delay: 0.15, size: 10, color: '#FFE08A' },
];

function GoldRivet({ cx, cy, r = 2.1 }: { cx: number; cy: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="url(#chestGoldGrad)" stroke="#7C4808" strokeWidth="0.6" />
      <circle cx={cx - r * 0.32} cy={cy - r * 0.32} r={r * 0.36} fill="#FFFBEB" opacity="0.9" />
    </g>
  );
}

export function RoyalTreasureChest({
  isHovered,
  isPressed,
  isOpening,
  reducedMotion,
}: RoyalTreasureChestProps) {
  return (
    <div
      className="relative flex items-center justify-center select-none mx-auto"
      style={{
        width: 'clamp(9.5rem, 26dvh, 18rem)',
        aspectRatio: '280 / 235',
      }}
    >
      {/* Pulsing golden aura behind the chest */}
      <div
        aria-hidden="true"
        className={`animate-chest-glow absolute inset-x-4 inset-y-6 rounded-full pointer-events-none transition-opacity duration-300 ${
          isOpening ? 'opacity-100' : isHovered ? 'opacity-95' : 'opacity-80'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 56%, rgba(255, 224, 138, 0.42) 0%, rgba(224, 165, 46, 0.18) 44%, rgba(249, 168, 212, 0.08) 64%, transparent 76%)',
        }}
      />

      {/* Anticipation shake + idle breathing wrapper (GPU transform/opacity only) */}
      <motion.div
        animate={
          reducedMotion
            ? { scale: isHovered && !isOpening ? 1.03 : 1 }
            : isOpening
            ? { scale: [1, 1.06, 1.02], y: [0, -4, 0], rotate: [0, -1.5, 1.5, 0] }
            : isPressed
            ? { scale: 0.96, rotate: [-2.2, 2.2, -1.2, 0] }
            : isHovered
            ? {
                scale: 1.04,
                y: -3,
                rotate: [0, -2.4, 2.4, -1.4, 1.2, 0],
              }
            : { scale: 1, y: 0, rotate: 0 }
        }
        transition={
          isHovered && !isOpening && !isPressed
            ? {
                rotate: { duration: 0.46, ease: 'easeInOut' },
                scale: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
                y: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
              }
            : { duration: 0.34, ease: [0.16, 1, 0.3, 1] }
        }
        className="relative w-full h-full flex items-center justify-center"
      >
        <div className={isOpening || reducedMotion ? 'w-full h-full' : 'w-full h-full animate-chest-float'}>
          <svg
            viewBox="0 0 280 235"
            shapeRendering="geometricPrecision"
            className="w-full h-full overflow-visible drop-shadow-[0_12px_24px_rgba(14,4,32,0.58)]"
            aria-hidden="true"
          >
            <defs>
              {/* Polished Royal Gold (#FFE08A to #E0A52E) */}
              <linearGradient id="chestGoldGrad" x1="10%" y1="5%" x2="90%" y2="95%">
                <stop offset="0%" stopColor="#FFF7CC" />
                <stop offset="24%" stopColor="#FFE08A" />
                <stop offset="68%" stopColor="#F4BE49" />
                <stop offset="100%" stopColor="#E0A52E" />
              </linearGradient>

              <linearGradient id="chestGoldBandVert" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#B87A14" />
                <stop offset="25%" stopColor="#FFE08A" />
                <stop offset="55%" stopColor="#FFF4BE" />
                <stop offset="82%" stopColor="#E0A52E" />
                <stop offset="100%" stopColor="#9C640C" />
              </linearGradient>

              <linearGradient id="chestGoldBevel" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFF7CC" />
                <stop offset="45%" stopColor="#FFE08A" />
                <stop offset="80%" stopColor="#E0A52E" />
                <stop offset="100%" stopColor="#9E650D" />
              </linearGradient>

              {/* Rich Royal Purple Velvet (#5B2A8C to #2E1050) */}
              <linearGradient id="chestPurpleLidGrad" x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#6B37A1" />
                <stop offset="35%" stopColor="#5B2A8C" />
                <stop offset="76%" stopColor="#3B1664" />
                <stop offset="100%" stopColor="#2E1050" />
              </linearGradient>

              <linearGradient id="chestPurpleBodyGrad" x1="18%" y1="0%" x2="82%" y2="100%">
                <stop offset="0%" stopColor="#5B2A8C" />
                <stop offset="48%" stopColor="#421B6D" />
                <stop offset="100%" stopColor="#2E1050" />
              </linearGradient>

              <radialGradient id="chestInteriorGrad" cx="50%" cy="60%" r="60%">
                <stop offset="0%" stopColor="#5B2A8C" />
                <stop offset="55%" stopColor="#2E1050" />
                <stop offset="100%" stopColor="#16062A" />
              </radialGradient>

              {/* Thin Rose-Gold Rim Light */}
              <linearGradient id="chestRoseRimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F9A8D4" stopOpacity="0.45" />
                <stop offset="32%" stopColor="#FDE68A" stopOpacity="0.92" />
                <stop offset="50%" stopColor="#FBCFE8" stopOpacity="0.95" />
                <stop offset="68%" stopColor="#FDE68A" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#F9A8D4" stopOpacity="0.45" />
              </linearGradient>

              {/* Heart Gem Radial Glow & Ruby-Rose Facets */}
              <radialGradient id="chestHeartGemGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFE08A" stopOpacity="0.85" />
                <stop offset="45%" stopColor="#FB7185" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#FFE08A" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="chestHeartGemGrad" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#FFF1F2" />
                <stop offset="28%" stopColor="#FDA4AF" />
                <stop offset="62%" stopColor="#E11D48" />
                <stop offset="100%" stopColor="#881337" />
              </radialGradient>

              {/* Ground Shadow */}
              <radialGradient id="chestGroundShadow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#070212" stopOpacity="0.76" />
                <stop offset="58%" stopColor="#0D041E" stopOpacity="0.44" />
                <stop offset="100%" stopColor="#0D041E" stopOpacity="0" />
              </radialGradient>

              {/* Opening Upward Light Beam */}
              <linearGradient id="chestLightBeamGrad" x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" stopColor="#FFF7CC" stopOpacity="0.95" />
                <stop offset="32%" stopColor="#FFE08A" stopOpacity="0.65" />
                <stop offset="70%" stopColor="#F9A8D4" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FFE08A" stopOpacity="0" />
              </linearGradient>

              {/* Rising Lock Ray */}
              <linearGradient id="chestLockRayGrad" x1="50%" y1="100%" x2="50%" y2="0%">
                <stop offset="0%" stopColor="#FFE08A" stopOpacity="0.52" />
                <stop offset="60%" stopColor="#FFF7CC" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#FFE08A" stopOpacity="0" />
              </linearGradient>

              {/* Sweeping Shimmer Highlight */}
              <linearGradient id="chestShimmerBandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="50%" stopColor="#FFFBEB" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>

              {/* Subtle Inner Shadow Filter */}
              <filter id="chestInnerShadow" x="-10%" y="-10%" width="120%" height="120%">
                <feOffset dx="0" dy="1.8" />
                <feGaussianBlur stdDeviation="1.6" result="blur" />
                <feComposite operator="out" in="SourceGraphic" in2="blur" result="inverse" />
                <feFlood floodColor="#150428" floodOpacity="0.6" result="color" />
                <feComposite operator="in" in="color" in2="inverse" result="shadow" />
                <feComposite operator="over" in="shadow" in2="SourceGraphic" />
              </filter>

              {/* Clip path matching the closed chest outline for gold trim shimmer sweep */}
              <clipPath id="chestClosedSilhouetteClip">
                <path d="M40 124 C42 74 76 54 140 54 C204 54 238 74 240 124 L234 128 L226 203 Q224 209 214 209 H66 Q56 209 54 203 L46 128 Z" />
              </clipPath>
            </defs>

            {/* 1. Ground Shadow & Soft Golden Reflection */}
            <ellipse cx="140" cy="215" rx="96" ry="15" fill="url(#chestGroundShadow)" />
            <ellipse cx="140" cy="211" rx="66" ry="7" fill="#FFE08A" opacity="0.14" />

            {/* 2. Open Interior & Golden Treasure Cavity (revealed cleanly as lid lifts) */}
            <motion.g
              initial={false}
              animate={{ opacity: isOpening ? 1 : 0 }}
              transition={{ duration: reducedMotion ? 0.12 : 0.3, ease: 'easeOut' }}
            >
              {/* Inner arched back wall of lifted lid */}
              <path
                d="M46 118 C48 74 82 54 140 54 C198 54 232 74 234 118 Z"
                fill="url(#chestInteriorGrad)"
                stroke="url(#chestGoldGrad)"
                strokeWidth="3"
              />
              {/* Cavity opening */}
              <path
                d="M52 122 Q140 108 228 122 L224 134 Q140 140 56 134 Z"
                fill="#140526"
                stroke="#E0A52E"
                strokeWidth="1.5"
              />
              {/* Nest of golden treasure glint inside chest */}
              <ellipse cx="140" cy="124" rx="72" ry="11" fill="#FFE08A" opacity="0.45" />
              <circle cx="98" cy="122" r="6" fill="url(#chestGoldGrad)" />
              <circle cx="116" cy="120" r="6.5" fill="url(#chestGoldGrad)" />
              <circle cx="136" cy="119" r="7" fill="url(#chestGoldGrad)" />
              <circle cx="158" cy="120" r="6.5" fill="url(#chestGoldGrad)" />
              <circle cx="178" cy="122" r="6" fill="url(#chestGoldGrad)" />
              <polygon points="126,115 133,115 136,120 129.5,126 123,120" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="0.7" />
              <polygon points="149,114 156,114 159,119 152.5,125 146,119" fill="#FB7185" stroke="#FFE4E6" strokeWidth="0.7" />
            </motion.g>

            {/* Warm Golden Light Beam bursting upward on open */}
            <motion.g
              initial={false}
              animate={{
                opacity: isOpening ? 1 : 0,
                scaleY: isOpening ? 1 : 0.15,
                scaleX: isOpening ? 1 : 0.45,
              }}
              transition={{ duration: reducedMotion ? 0.12 : 0.52, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: '140px 124px' }}
            >
              <polygon points="62,126 18,4 262,4 218,126" fill="url(#chestLightBeamGrad)" />
              <polygon points="94,126 70,0 210,0 186,126" fill="url(#chestLightBeamGrad)" opacity="0.7" />
            </motion.g>

            {/* 3. Chest Lower Body (Rich Purple Velvet + Polished Gold Trim + Corner Plates + Rivets) */}
            <g>
              {/* Side Gold Carrying Rings */}
              <g>
                <ellipse cx="47" cy="154" rx="7" ry="10.5" fill="none" stroke="url(#chestGoldGrad)" strokeWidth="3.5" />
                <rect x="47" y="143" width="6" height="12" rx="2.5" fill="url(#chestGoldGrad)" stroke="#7C4808" strokeWidth="0.7" />
                <ellipse cx="233" cy="154" rx="7" ry="10.5" fill="none" stroke="url(#chestGoldGrad)" strokeWidth="3.5" />
                <rect x="227" y="143" width="6" height="12" rx="2.5" fill="url(#chestGoldGrad)" stroke="#7C4808" strokeWidth="0.7" />
              </g>

              {/* Main Purple Velvet Tapered Body */}
              <path
                d="M49 125 H231 L224 198 Q223 206 214 206 H66 Q57 206 56 198 Z"
                fill="url(#chestPurpleBodyGrad)"
                filter="url(#chestInnerShadow)"
              />

              {/* Subtle Vertical Velvet Panel Shading */}
              <path d="M98 128 H134 L132 195 H96 Z" fill="#FFFFFF" opacity="0.035" />
              <path d="M146 128 H182 L184 195 H148 Z" fill="#FFFFFF" opacity="0.035" />
              {/* Top overhang shadow beneath lid lip */}
              <path d="M50 127 H230 L229 135 H51 Z" fill="#130424" opacity="0.58" />

              {/* Vertical Gold Bands (Straps) */}
              <path
                d="M78 126 H95 L93 202 H77 Z"
                fill="url(#chestGoldBandVert)"
                stroke="#7C4808"
                strokeWidth="0.8"
              />
              <path
                d="M185 126 H202 L203 202 H187 Z"
                fill="url(#chestGoldBandVert)"
                stroke="#7C4808"
                strokeWidth="0.8"
              />

              {/* Ornate Gold Bottom Plinth */}
              <path
                d="M52 193 H228 L226 203 Q224 208 216 208 H64 Q56 208 54 203 Z"
                fill="url(#chestGoldBevel)"
                stroke="#7C4808"
                strokeWidth="1"
              />
              <line x1="57" y1="195.2" x2="223" y2="195.2" stroke="#FFFBEB" strokeOpacity="0.65" strokeWidth="1" />

              {/* Ornate Gold Corner Plates (Bottom Left & Bottom Right + Upper Body Corners) */}
              <path
                d="M53 170 L66 170 Q72 170 72 176 L72 206 L62 206 Q55 206 54 199 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.9"
              />
              <path
                d="M227 170 L214 170 Q208 170 208 176 L208 206 L218 206 Q225 206 226 199 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.9"
              />
              {/* Upper side gold brackets */}
              <path
                d="M49 125 L68 125 L68 139 Q68 145 62 145 L51 145 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.85"
              />
              <path
                d="M231 125 L212 125 L212 139 Q212 145 218 145 L229 145 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.85"
              />

              {/* Upper Body Lip Gold Trim */}
              <rect
                x="46"
                y="121"
                width="188"
                height="8.5"
                rx="3.5"
                fill="url(#chestGoldBevel)"
                stroke="#7C4808"
                strokeWidth="0.9"
              />
              <line x1="50" y1="122.8" x2="230" y2="122.8" stroke="#FFFBEB" strokeOpacity="0.7" strokeWidth="1" />

              {/* Thin Rose-Gold Rim Light along body outer silhouette */}
              <path
                d="M49 128 L56 200 Q57 207 65 207 H215 Q223 207 224 200 L231 128"
                fill="none"
                stroke="url(#chestRoseRimGrad)"
                strokeWidth="1.2"
                opacity="0.7"
              />

              {/* Base Rivets */}
              <GoldRivet cx={60} cy={135} />
              <GoldRivet cx={220} cy={135} />
              <GoldRivet cx={86.5} cy={145} />
              <GoldRivet cx={86} cy={176} />
              <GoldRivet cx={193.5} cy={145} />
              <GoldRivet cx={194} cy={176} />
              <GoldRivet cx={61} cy={182} />
              <GoldRivet cx={64} cy={198} />
              <GoldRivet cx={219} cy={182} />
              <GoldRivet cx={216} cy={198} />
              <GoldRivet cx={114} cy={200} />
              <GoldRivet cx={140} cy={200} />
              <GoldRivet cx={166} cy={200} />
            </g>

            {/* 4. Rounded Arched Royal Lid (smoothly swings open on unlock) */}
            <motion.g
              initial={false}
              animate={
                isOpening
                  ? { y: reducedMotion ? -14 : -34, scaleY: 0.72, rotate: reducedMotion ? 0 : -5 }
                  : { y: 0, scaleY: 1, rotate: 0 }
              }
              transition={{ duration: reducedMotion ? 0.14 : 0.48, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: '140px 118px' }}
            >
              {/* Lid Dome Purple Velvet */}
              <path
                d="M41 122 C43 74 76 54 140 54 C204 54 237 74 239 122 Z"
                fill="url(#chestPurpleLidGrad)"
                filter="url(#chestInnerShadow)"
              />

              {/* Subtle Dome Specular Sheen */}
              <path
                d="M66 96 C78 72 104 61 140 61 C176 61 202 72 214 96 C192 84 166 79 140 79 C114 79 88 84 66 96 Z"
                fill="#A855F7"
                opacity="0.22"
              />

              {/* Curved Outer Gold Edge Straps */}
              <path
                d="M41 122 C42 92 52 72 68 63 L74 68 C60 77 52 95 51 122 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.8"
              />
              <path
                d="M239 122 C238 92 228 72 212 63 L206 68 C220 77 228 95 229 122 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.8"
              />

              {/* Twin Arched Gold Straps Over the Lid */}
              <path
                d="M76 122 C77 83 84 62 94 57 L107 55.5 C98 63 94 84 94 122 Z"
                fill="url(#chestGoldBandVert)"
                stroke="#7C4808"
                strokeWidth="0.85"
              />
              <path
                d="M204 122 C203 83 196 62 186 57 L173 55.5 C182 63 186 84 186 122 Z"
                fill="url(#chestGoldBandVert)"
                stroke="#7C4808"
                strokeWidth="0.85"
              />

              {/* Center Crown Finial Accent on Top Arch */}
              <path
                d="M126 55 Q140 46 154 55 L150 61 Q140 57 130 61 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.8"
              />
              <circle cx="140" cy="52" r="2.6" fill="#FFF7CC" stroke="#9E650D" strokeWidth="0.7" />

              {/* Ornate Lid Corner Filigree Plates */}
              <path
                d="M42 118 L63 118 L63 103 Q55 103 49 109 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.8"
              />
              <path
                d="M238 118 L217 118 L217 103 Q225 103 231 109 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.8"
              />

              {/* Horizontal Gold Rim Along Bottom of Lid */}
              <rect
                x="40"
                y="115"
                width="200"
                height="9"
                rx="4.2"
                fill="url(#chestGoldBevel)"
                stroke="#7C4808"
                strokeWidth="0.9"
              />
              <line x1="45" y1="117" x2="235" y2="117" stroke="#FFFBEB" strokeOpacity="0.78" strokeWidth="1.1" />

              {/* Thin Rose-Gold Rim Light Tracing Top Arch */}
              <path
                d="M44 114 C46 72 79 55 140 55 C201 55 234 72 236 114"
                fill="none"
                stroke="url(#chestRoseRimGrad)"
                strokeWidth="1.35"
                strokeLinecap="round"
              />

              {/* Lid Rivets */}
              <GoldRivet cx={54} cy={112} r={1.8} />
              <GoldRivet cx={226} cy={112} r={1.8} />
              <GoldRivet cx={87} cy={92} r={2} />
              <GoldRivet cx={94} cy={70} r={1.9} />
              <GoldRivet cx={193} cy={92} r={2} />
              <GoldRivet cx={186} cy={70} r={1.9} />
              <GoldRivet cx={61} cy={80} r={1.8} />
              <GoldRivet cx={219} cy={80} r={1.8} />

              {/* Top Clasp Tongue Overlapping Lock */}
              <path
                d="M126 114 H154 L150 124 Q140 128 130 124 Z"
                fill="url(#chestGoldGrad)"
                stroke="#7C4808"
                strokeWidth="0.85"
              />
            </motion.g>

            {/* 5. Sweeping Shimmer Highlight Across Gold Trim (Closed Idle) */}
            {!isOpening && (
              <g clipPath="url(#chestClosedSilhouetteClip)" pointerEvents="none">
                <g className="animate-chest-shimmer">
                  <polygon
                    points="20,45 62,45 14,220 -28,220"
                    fill="url(#chestShimmerBandGrad)"
                  />
                </g>
              </g>
            )}

            {/* 6. Decorative Gold Lock Plate & Glowing Heart Gem (fades slightly/drops when open) */}
            <motion.g
              initial={false}
              animate={{
                opacity: isOpening ? 0.35 : 1,
                y: isOpening ? 6 : 0,
              }}
              transition={{ duration: reducedMotion ? 0.1 : 0.3 }}
            >
              {/* Glowing halo behind heart gem */}
              <circle cx="140" cy="131" r="26" fill="url(#chestHeartGemGlow)" />

              {/* Ornate Crest / Shield Lock Escutcheon */}
              <path
                d="M120 116 Q140 109 160 116 L163 134 Q161 151 140 158 Q119 151 117 134 Z"
                fill="url(#chestGoldBevel)"
                stroke="#7C4808"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Inner Engraved Crest Border */}
              <path
                d="M124 119 Q140 113 156 119 L158.5 133.5 Q157 147 140 153 Q123 147 121.5 133.5 Z"
                fill="none"
                stroke="#FFF7CC"
                strokeOpacity="0.6"
                strokeWidth="0.9"
              />
              {/* Lock Plate Corner Rivets */}
              <GoldRivet cx={124.5} cy={121.5} r={1.5} />
              <GoldRivet cx={155.5} cy={121.5} r={1.5} />
              <GoldRivet cx={127} cy={144} r={1.4} />
              <GoldRivet cx={153} cy={144} r={1.4} />

              {/* Raised Gold Bezel Ring Around Heart Gem */}
              <circle
                cx="140"
                cy="132"
                r="13.5"
                fill="#451A03"
                fillOpacity="0.45"
                stroke="url(#chestGoldGrad)"
                strokeWidth="2.2"
              />

              {/* Glowing Heart-Shaped Center Gem */}
              <path
                d="M140 142.2l-1.4-1.25C133.7 136.6 130.6 133.8 130.6 129.9a5.1 5.1 0 0 1 9.4-3.2 5.1 5.1 0 0 1 9.4 3.2c0 3.9-3.1 6.7-8 11.05l-1.4 1.25Z"
                fill="url(#chestHeartGemGrad)"
                stroke="#FFE08A"
                strokeWidth="1.15"
                strokeLinejoin="round"
              />
              {/* Heart Gem Facet Highlight & Star Glint */}
              <path
                d="M133.2 128.4c0.5-1.5 2.1-2.3 3.6-1.7"
                fill="none"
                stroke="#FFF1F2"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
              <path
                d="M136.5 127.5L137.1 129.1L138.7 129.7L137.1 130.3L136.5 131.9L135.9 130.3L134.3 129.7L135.9 129.1Z"
                fill="#FFFFFF"
                opacity="0.92"
              />
            </motion.g>

            {/* 7. Idle Light Rays & Tiny Gold Sparkles Rising Slowly From the Lock */}
            {!isOpening && (
              <g pointerEvents="none">
                {/* Soft rising light rays from lock gem */}
                <g className="animate-lock-ray" style={{ transformOrigin: '140px 128px' }}>
                  <polygon points="135,126 121,82 133,82 139,126" fill="url(#chestLockRayGrad)" />
                  <polygon points="141,126 147,82 159,82 145,126" fill="url(#chestLockRayGrad)" />
                  <polygon points="137,126 134,74 146,74 143,126" fill="url(#chestLockRayGrad)" />
                </g>

                {/* Tiny 4-point sparkles rising slowly */}
                {LOCK_SPARKLES.map((sp, i) => (
                  <g
                    key={i}
                    className="animate-lock-sparkle"
                    style={{
                      animationDelay: sp.delay,
                      transformOrigin: `${sp.x}px ${sp.y}px`,
                    }}
                  >
                    <path
                      d={`M${sp.x} ${sp.y - sp.size}L${sp.x + sp.size * 0.28} ${sp.y - sp.size * 0.28}L${sp.x + sp.size} ${sp.y}L${sp.x + sp.size * 0.28} ${sp.y + sp.size * 0.28}L${sp.x} ${sp.y + sp.size}L${sp.x - sp.size * 0.28} ${sp.y + sp.size * 0.28}L${sp.x - sp.size} ${sp.y}L${sp.x - sp.size * 0.28} ${sp.y - sp.size * 0.28}Z`}
                      fill={sp.color}
                    />
                  </g>
                ))}
              </g>
            )}

            {/* 8. Opening Burst: SVG Gold Coins, Faceted Gems & Sparkles Flying Out */}
            {isOpening && !reducedMotion && (
              <g pointerEvents="none">
                {BURST_COINS.map((coin) => (
                  <motion.g
                    key={coin.id}
                    initial={{ x: 140, y: 120, scale: 0.3, rotate: 0, opacity: 0 }}
                    animate={{
                      x: 140 + coin.dx,
                      y: [120, 120 + coin.dy, 120 + coin.dy + 22],
                      scale: [0.3, coin.scale, coin.scale * 0.9],
                      rotate: coin.rot,
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 0.88,
                      delay: coin.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <circle cx="0" cy="0" r="8.5" fill="url(#chestGoldGrad)" stroke="#9E650D" strokeWidth="1.1" />
                    <circle cx="0" cy="0" r="5.8" fill="none" stroke="#FFFBEB" strokeOpacity="0.65" strokeWidth="0.9" />
                    <path d="M0 -3.5L1 -0.9L3.6 0L1 0.9L0 3.5L-1 0.9L-3.6 0L-1 -0.9Z" fill="#FFFBEB" />
                  </motion.g>
                ))}

                {BURST_GEMS.map((gem) => (
                  <motion.g
                    key={gem.id}
                    initial={{ x: 140, y: 120, scale: 0.25, rotate: 0, opacity: 0 }}
                    animate={{
                      x: 140 + gem.dx,
                      y: [120, 120 + gem.dy, 120 + gem.dy + 18],
                      scale: [0.25, 1.05, 0.88],
                      rotate: gem.rot,
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 0.9,
                      delay: gem.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <polygon
                      points="-5.5,-5 5.5,-5 9,0 0,9.5 -9,0"
                      fill={gem.fill}
                      stroke={gem.rim}
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                    />
                    <polygon points="-5.5,-5 5.5,-5 3.6,0 -3.6,0" fill="#FFFFFF" opacity="0.45" />
                  </motion.g>
                ))}

                {BURST_SPARKLES.map((sp) => (
                  <motion.g
                    key={sp.id}
                    initial={{ x: 140, y: 118, scale: 0.2, opacity: 0 }}
                    animate={{
                      x: 140 + sp.dx,
                      y: 118 + sp.dy,
                      scale: [0.2, 1.2, 0.3],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: 0.82,
                      delay: sp.delay,
                      ease: 'easeOut',
                    }}
                  >
                    <path
                      d={`M0 ${-sp.size / 2}L${sp.size * 0.14} ${-sp.size * 0.14}L${sp.size / 2} 0L${sp.size * 0.14} ${sp.size * 0.14}L0 ${sp.size / 2}L${-sp.size * 0.14} ${sp.size * 0.14}L${-sp.size / 2} 0L${-sp.size * 0.14} ${-sp.size * 0.14}Z`}
                      fill={sp.color}
                    />
                  </motion.g>
                ))}
              </g>
            )}
          </svg>
        </div>
      </motion.div>
    </div>
  );
}
