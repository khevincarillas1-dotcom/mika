import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'

interface Rose {
  id: number
  x: number
  size: number
  color: string
  darkColor: string
  lightColor: string
  delay: number
  row: 'front' | 'mid' | 'back'
  swayPhase: number
}

const ROSES: Rose[] = [
  { id: 0,  x: 3,   size: 100, color: '#C41E3A', darkColor: '#7A0D1A', lightColor: '#E87090', delay: 0.0, row: 'front', swayPhase: 0 },
  { id: 1,  x: 13,  size: 85,  color: '#9B1030', darkColor: '#5A0818', lightColor: '#C85070', delay: 0.5, row: 'front', swayPhase: 1 },
  { id: 2,  x: 22,  size: 115, color: '#B01030', darkColor: '#6A0C1A', lightColor: '#D87090', delay: 0.3, row: 'front', swayPhase: 2 },
  { id: 3,  x: 33,  size: 95,  color: '#CC2244', darkColor: '#7A0D22', lightColor: '#E890A8', delay: 0.8, row: 'front', swayPhase: 3 },
  { id: 4,  x: 43,  size: 125, color: '#A01828', darkColor: '#600D18', lightColor: '#C87088', delay: 0.1, row: 'front', swayPhase: 4 },
  { id: 5,  x: 54,  size: 100, color: '#C41E3A', darkColor: '#7A0D1A', lightColor: '#E87090', delay: 0.6, row: 'front', swayPhase: 5 },
  { id: 6,  x: 64,  size: 110, color: '#B82040', darkColor: '#6A0D20', lightColor: '#D880A0', delay: 0.4, row: 'front', swayPhase: 6 },
  { id: 7,  x: 75,  size: 90,  color: '#9B1030', darkColor: '#5A0818', lightColor: '#C06080', delay: 0.9, row: 'front', swayPhase: 7 },
  { id: 8,  x: 85,  size: 105, color: '#C41E3A', darkColor: '#7A0D1A', lightColor: '#E87090', delay: 0.2, row: 'front', swayPhase: 8 },
  { id: 9,  x: 95,  size: 80,  color: '#A82030', darkColor: '#600D18', lightColor: '#C87088', delay: 0.7, row: 'front', swayPhase: 9 },
  // Mid row
  { id: 10, x: 7,   size: 72,  color: '#8B0020', darkColor: '#4A0810', lightColor: '#B06070', delay: 1.2, row: 'mid', swayPhase: 0.5 },
  { id: 11, x: 19,  size: 78,  color: '#C41E3A', darkColor: '#7A0D1A', lightColor: '#E87090', delay: 1.5, row: 'mid', swayPhase: 1.5 },
  { id: 12, x: 31,  size: 68,  color: '#B01030', darkColor: '#6A0C18', lightColor: '#D07088', delay: 1.0, row: 'mid', swayPhase: 2.5 },
  { id: 13, x: 47,  size: 82,  color: '#9B1030', darkColor: '#5A0818', lightColor: '#C06080', delay: 1.4, row: 'mid', swayPhase: 3.5 },
  { id: 14, x: 59,  size: 75,  color: '#C41E3A', darkColor: '#7A0D1A', lightColor: '#E87090', delay: 1.1, row: 'mid', swayPhase: 4.5 },
  { id: 15, x: 70,  size: 70,  color: '#A82030', darkColor: '#600D18', lightColor: '#C87088', delay: 1.7, row: 'mid', swayPhase: 5.5 },
  { id: 16, x: 82,  size: 76,  color: '#8B0020', darkColor: '#4A0810', lightColor: '#B06070', delay: 1.3, row: 'mid', swayPhase: 6.5 },
  // Back row
  { id: 17, x: 25,  size: 55,  color: '#7A0018', darkColor: '#400810', lightColor: '#A05068', delay: 2.0, row: 'back', swayPhase: 1 },
  { id: 18, x: 50,  size: 60,  color: '#8B0020', darkColor: '#4A0810', lightColor: '#B06070', delay: 2.3, row: 'back', swayPhase: 2 },
  { id: 19, x: 74,  size: 55,  color: '#7A0018', darkColor: '#400810', lightColor: '#A05068', delay: 2.6, row: 'back', swayPhase: 3 },
]

function RoseSVG({ rose, allBloom }: { rose: Rose; allBloom: boolean }) {
  const [progress, setProgress] = useState(0)
  const rafRef = useRef<number>(0)
  const startRef = useRef<number | null>(null)
  const [sway, setSway] = useState(0)
  const swayRaf = useRef<number>(0)

  const runBloom = useCallback((duration: number, delayMs: number) => {
    startRef.current = null
    setProgress(0)
    const t = setTimeout(() => {
      const animate = (now: number) => {
        if (!startRef.current) startRef.current = now
        const p = Math.min((now - startRef.current) / duration, 1)
        setProgress(p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p)
        if (p < 1) rafRef.current = requestAnimationFrame(animate)
      }
      rafRef.current = requestAnimationFrame(animate)
    }, delayMs)
    return t
  }, [])

  useEffect(() => {
    const t = runBloom(4000, rose.delay * 1000)
    // Gentle sway
    const swayAnimate = (now: number) => {
      setSway(Math.sin(now * 0.001 + rose.swayPhase) * 3)
      swayRaf.current = requestAnimationFrame(swayAnimate)
    }
    swayRaf.current = requestAnimationFrame(swayAnimate)
    return () => { clearTimeout(t); cancelAnimationFrame(rafRef.current); cancelAnimationFrame(swayRaf.current) }
  }, [rose.delay, rose.swayPhase, runBloom])

  useEffect(() => {
    if (allBloom) {
      cancelAnimationFrame(rafRef.current)
      const t = runBloom(2000, rose.id * 50)
      return () => { clearTimeout(t); cancelAnimationFrame(rafRef.current) }
    }
  }, [allBloom, rose.id, runBloom])

  if (progress < 0.02) return null

  const r = rose.size * progress
  const stemH = rose.size * 1.6 * progress
  const color = allBloom ? '#D4538A' : rose.color
  const dark = rose.darkColor
  const light = rose.lightColor

  const bottomOffset = rose.row === 'front' ? 0 : rose.row === 'mid' ? 20 : 45

  return (
    <div style={{
      position: 'absolute',
      bottom: bottomOffset,
      left: `${rose.x}%`,
      transform: `translateX(-50%) rotate(${sway}deg)`,
      transformOrigin: 'bottom center',
      pointerEvents: 'none',
      zIndex: rose.row === 'front' ? 3 : rose.row === 'mid' ? 2 : 1,
    }}>
      <svg
        width={r * 2.6}
        height={stemH + r * 1.4}
        viewBox={`${-r * 1.3} ${-r * 1.2} ${r * 2.6} ${stemH + r * 1.4}`}
        overflow="visible"
        style={{ display: 'block' }}
      >
        {/* === STEM === */}
        <defs>
          <linearGradient id={`stem-${rose.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1A3A0A" />
            <stop offset="50%" stopColor="#2D6B1A" />
            <stop offset="100%" stopColor="#1A3A0A" />
          </linearGradient>
        </defs>
        <path
          d={`M 0 ${stemH * 0.98} C ${r * 0.1} ${stemH * 0.7} ${-r * 0.08} ${stemH * 0.4} 0 ${r * 0.1}`}
          stroke={`url(#stem-${rose.id})`}
          strokeWidth={Math.max(2.5, r * 0.08)}
          fill="none"
          strokeLinecap="round"
        />

        {/* === THORNS === */}
        {progress > 0.3 && <>
          <path d={`M ${-r * 0.03} ${stemH * 0.65} L ${-r * 0.25} ${stemH * 0.58} L ${-r * 0.02} ${stemH * 0.55}`} fill="#1A3A0A" />
          <path d={`M ${r * 0.02} ${stemH * 0.42} L ${r * 0.22} ${stemH * 0.35} L ${r * 0.01} ${stemH * 0.32}`} fill="#1A3A0A" />
        </>}

        {/* === LEAVES === */}
        {progress > 0.2 && (
          <>
            {/* Left leaf */}
            <g transform={`translate(${-r * 0.04}, ${stemH * 0.6}) rotate(-45)`}>
              <defs>
                <linearGradient id={`leaf1-${rose.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3A8A20" />
                  <stop offset="100%" stopColor="#1A4A0A" />
                </linearGradient>
              </defs>
              <ellipse
                rx={r * 0.38 * Math.min((progress - 0.2) / 0.5, 1)}
                ry={r * 0.17 * Math.min((progress - 0.2) / 0.5, 1)}
                fill={`url(#leaf1-${rose.id})`}
              />
              {/* Leaf vein */}
              <line x1={-r * 0.3} y1="0" x2={r * 0.3} y2="0"
                stroke="#1A4A0A" strokeWidth="0.5" opacity="0.5"
                strokeDasharray="2,2"
              />
            </g>
            {/* Right leaf */}
            <g transform={`translate(${r * 0.04}, ${stemH * 0.38}) rotate(40)`}>
              <defs>
                <linearGradient id={`leaf2-${rose.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2D7A18" />
                  <stop offset="100%" stopColor="#1A4A0A" />
                </linearGradient>
              </defs>
              <ellipse
                rx={r * 0.32 * Math.min((progress - 0.2) / 0.5, 1)}
                ry={r * 0.14 * Math.min((progress - 0.2) / 0.5, 1)}
                fill={`url(#leaf2-${rose.id})`}
              />
            </g>
          </>
        )}

        {/* === ROSE HEAD === */}
        <g transform={`translate(0, 0)`}>
          {/* Sepals */}
          {[0, 72, 144, 216, 288].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            const sp = Math.min(progress * 2.5, 1)
            return (
              <ellipse key={`sep-${i}`}
                cx={Math.cos(rad) * r * 0.32 * sp}
                cy={Math.sin(rad) * r * 0.32 * sp + r * 0.18}
                rx={r * 0.1 * sp} ry={r * 0.28 * sp}
                fill="#2A5A14"
                transform={`rotate(${deg + 15}, ${Math.cos(rad) * r * 0.32 * sp}, ${Math.sin(rad) * r * 0.32 * sp + r * 0.18})`}
                opacity={0.95}
              />
            )
          })}

          {/* === OUTER PETALS (fully open) === */}
          {progress > 0.45 && [0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg, i) => {
            const p2 = Math.min((progress - 0.45) / 0.55, 1)
            const rad = (deg * Math.PI) / 180
            const dist = r * 0.72 * p2
            const tiltX = Math.cos(rad) * 0.4 * p2
            return (
              <g key={`op-${i}`} transform={`translate(${Math.cos(rad) * dist}, ${Math.sin(rad) * dist}) rotate(${deg})`}>
                <defs>
                  <radialGradient id={`op-${rose.id}-${i}`} cx="50%" cy="80%" r="60%">
                    <stop offset="0%" stopColor={light} stopOpacity="0.95" />
                    <stop offset="60%" stopColor={color} stopOpacity="0.9" />
                    <stop offset="100%" stopColor={dark} stopOpacity="0.8" />
                  </radialGradient>
                </defs>
                <ellipse
                  rx={r * 0.3}
                  ry={r * 0.5}
                  fill={`url(#op-${rose.id}-${i})`}
                  opacity={0.88 * p2}
                  transform={`rotate(${tiltX * 15}, 0, ${r * 0.5})`}
                />
                {/* Petal crease */}
                <line x1="0" y1={-r * 0.1} x2="0" y2={r * 0.4}
                  stroke={dark} strokeWidth="0.3" opacity={0.3 * p2}
                />
              </g>
            )
          })}

          {/* === MID PETALS === */}
          {progress > 0.28 && [0, 51.4, 102.8, 154.2, 205.6, 257, 308.4].map((deg, i) => {
            const p2 = Math.min((progress - 0.28) / 0.72, 1)
            const rad = (deg * Math.PI) / 180
            const dist = r * 0.44 * p2
            return (
              <g key={`mp-${i}`} transform={`translate(${Math.cos(rad) * dist}, ${Math.sin(rad) * dist}) rotate(${deg})`}>
                <defs>
                  <radialGradient id={`mp-${rose.id}-${i}`} cx="50%" cy="70%" r="55%">
                    <stop offset="0%" stopColor={light} stopOpacity="0.9" />
                    <stop offset="50%" stopColor={color} stopOpacity="0.95" />
                    <stop offset="100%" stopColor={dark} stopOpacity="0.85" />
                  </radialGradient>
                </defs>
                <ellipse
                  rx={r * 0.24}
                  ry={r * 0.42}
                  fill={`url(#mp-${rose.id}-${i})`}
                  opacity={0.95 * p2}
                />
              </g>
            )
          })}

          {/* === INNER PETALS (tight spiral) === */}
          {[0, 72, 144, 216, 288].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            const dist = r * 0.2 * progress
            return (
              <g key={`ip-${i}`} transform={`translate(${Math.cos(rad) * dist}, ${Math.sin(rad) * dist}) rotate(${deg})`}>
                <ellipse
                  rx={r * 0.17 * progress}
                  ry={r * 0.3 * progress}
                  fill={dark}
                  opacity={0.95 * progress}
                />
              </g>
            )
          })}

          {/* === CENTER === */}
          <defs>
            <radialGradient id={`center-${rose.id}`} cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#8B2020" />
              <stop offset="100%" stopColor={dark} />
            </radialGradient>
          </defs>
          <circle r={r * 0.15 * progress} fill={`url(#center-${rose.id})`} opacity={progress} />
          {/* Stamen dots */}
          {progress > 0.7 && [0, 60, 120, 180, 240, 300].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            return (
              <circle key={`stm-${i}`}
                cx={Math.cos(rad) * r * 0.08}
                cy={Math.sin(rad) * r * 0.08}
                r={r * 0.025}
                fill="#FFD080"
                opacity={Math.min((progress - 0.7) / 0.3, 1) * 0.9}
              />
            )
          })}

          {/* Soft glow */}
          <circle r={r * 0.65 * progress} fill={color} opacity={0.04 * progress} />
        </g>
      </svg>
    </div>
  )
}

export function FlowerGardenScene() {
  const nextScene = useAppStore((s) => s.nextScene)
  const markComplete = useAppStore((s) => s.markSceneComplete)
  const [allBloom, setAllBloom] = useState(false)
  const [heartEffects, setHeartEffects] = useState<{ id: number; x: number; y: number }[]>([])
  const heartIdRef = useRef(0)

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const id = heartIdRef.current++
    setHeartEffects((prev) => [...prev, { id, x: e.clientX, y: e.clientY }])
    setTimeout(() => setHeartEffects((prev) => prev.filter((h) => h.id !== id)), 1500)
  }, [])

  const handleContinue = () => {
    markComplete('flower-garden')
    nextScene()
  }

  return (
    <div
      className="scene-container"
      onClick={handleClick}
      style={{
        background: 'radial-gradient(ellipse at 50% 110%, #3D0A18 0%, #200810 30%, #0F0308 65%, #050108 100%)',
        overflow: 'hidden',
      }}
    >
      <FloatingPetals count={22} />
      <GlowParticles count={22} />

      {/* Flower garden */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '75%',
        zIndex: 3,
      }}>
        {ROSES.map((rose) => (
          <RoseSVG key={rose.id} rose={rose} allBloom={allBloom} />
        ))}
      </div>

      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0, right: 0,
        height: '70px',
        background: 'linear-gradient(to top, #080108 0%, #100308 50%, transparent 100%)',
        zIndex: 5,
        pointerEvents: 'none',
      }} />

      {/* Atmospheric depth haze */}
      <div style={{
        position: 'absolute',
        bottom: '55px', left: 0, right: 0,
        height: '120px',
        background: 'linear-gradient(to top, rgba(20,3,10,0.6) 0%, transparent 100%)',
        zIndex: 4,
        pointerEvents: 'none',
      }} />

      {/* Top vignette */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: '30%',
        background: 'linear-gradient(to bottom, rgba(5,1,8,0.9) 0%, transparent 100%)',
        zIndex: 4,
        pointerEvents: 'none',
      }} />

      {/* Heart effects */}
      <AnimatePresence>
        {heartEffects.map((h) => (
          <motion.div
            key={h.id}
            initial={{ opacity: 1, scale: 0.5, x: '-50%', y: 0 }}
            animate={{ opacity: 0, scale: 2.5, y: -100 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              left: h.x, top: h.y,
              zIndex: 20,
              pointerEvents: 'none',
              color: '#E8718A',
              fontSize: '2rem',
              textShadow: '0 0 20px rgba(232,113,138,1)',
            }}
          >
            ♥
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Content */}
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '40px 24px 60px',
        pointerEvents: 'none',
      }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          style={{ textAlign: 'center' }}
        >
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 4, repeat: Infinity }}
            style={{ fontSize: '0.7rem', letterSpacing: '0.3em', color: '#D4AF7A', textTransform: 'uppercase', fontFamily: 'Lora, serif', marginBottom: '8px' }}
          >
            Scene I — The Garden
          </motion.div>
          <h2
            className="font-serif-display glow-rose"
            style={{ fontSize: 'clamp(1.4rem, 5vw, 2.8rem)', color: '#FDF6EC', textShadow: '0 2px 30px rgba(0,0,0,0.9)' }}
          >
            Every flower reminds me of you.
          </h2>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', pointerEvents: 'auto' }}>
          {!allBloom && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 3 }}
              onClick={(e) => { e.stopPropagation(); setAllBloom(true); markComplete('flower-garden') }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                background: 'rgba(107,27,42,0.6)',
                border: '1px solid rgba(232,113,138,0.6)',
                borderRadius: '24px',
                padding: '10px 28px',
                color: '#F5C2CB',
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '1rem',
                cursor: 'pointer',
                backdropFilter: 'blur(12px)',
                letterSpacing: '0.08em',
              }}
            >
              ✦ Bloom All Flowers
            </motion.button>
          )}
          <ContinueButton label="Continue Our Story" onClick={handleContinue} />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 4 }}
            style={{ color: '#FDF6EC', fontSize: '0.75rem', fontFamily: 'Lora, serif', letterSpacing: '0.08em' }}
          >
            Click anywhere to leave a heart
          </motion.p>
        </div>
      </div>
    </div>
  )
}
