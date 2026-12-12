import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'

interface Rose {
  id: number
  x: number       // percent 0-100
  y: number       // percent from bottom 0-100 (of garden area)
  size: number    // percent of container width
  color: string
  darkColor: string
  lightColor: string
  delay: number
  swayPhase: number
  zIndex: number
}

const COLORS = [
  { color: '#C41E3A', darkColor: '#7A0D1A', lightColor: '#F090A8' },
  { color: '#9B1030', darkColor: '#5A0818', lightColor: '#D07090' },
  { color: '#B01030', darkColor: '#6A0C18', lightColor: '#E080A0' },
  { color: '#CC2244', darkColor: '#7A0D22', lightColor: '#F0A0B8' },
  { color: '#A01828', darkColor: '#600D18', lightColor: '#D08098' },
]

// x = % from left, y = % from bottom of garden area, size = % of screen width
const BASE_ROSES: Rose[] = [
  // Front row - large, at bottom
  { id: 0,  x: 5,   y: 0,  size: 18, ...COLORS[0], delay: 0.0, swayPhase: 0,   zIndex: 5 },
  { id: 1,  x: 16,  y: 0,  size: 16, ...COLORS[1], delay: 0.5, swayPhase: 1,   zIndex: 5 },
  { id: 2,  x: 27,  y: 0,  size: 20, ...COLORS[2], delay: 0.3, swayPhase: 2,   zIndex: 5 },
  { id: 3,  x: 38,  y: 0,  size: 17, ...COLORS[3], delay: 0.8, swayPhase: 3,   zIndex: 5 },
  { id: 4,  x: 50,  y: 0,  size: 21, ...COLORS[4], delay: 0.1, swayPhase: 4,   zIndex: 5 },
  { id: 5,  x: 61,  y: 0,  size: 18, ...COLORS[0], delay: 0.6, swayPhase: 5,   zIndex: 5 },
  { id: 6,  x: 72,  y: 0,  size: 19, ...COLORS[2], delay: 0.4, swayPhase: 6,   zIndex: 5 },
  { id: 7,  x: 83,  y: 0,  size: 16, ...COLORS[1], delay: 0.9, swayPhase: 7,   zIndex: 5 },
  { id: 8,  x: 94,  y: 0,  size: 17, ...COLORS[3], delay: 0.2, swayPhase: 8,   zIndex: 5 },
  // Mid row - slightly up and smaller
  { id: 9,  x: 10,  y: 8,  size: 13, ...COLORS[1], delay: 1.2, swayPhase: 0.5, zIndex: 4 },
  { id: 10, x: 22,  y: 8,  size: 14, ...COLORS[0], delay: 1.5, swayPhase: 1.5, zIndex: 4 },
  { id: 11, x: 34,  y: 8,  size: 12, ...COLORS[2], delay: 1.0, swayPhase: 2.5, zIndex: 4 },
  { id: 12, x: 46,  y: 8,  size: 15, ...COLORS[4], delay: 1.4, swayPhase: 3.5, zIndex: 4 },
  { id: 13, x: 58,  y: 8,  size: 13, ...COLORS[1], delay: 1.1, swayPhase: 4.5, zIndex: 4 },
  { id: 14, x: 70,  y: 8,  size: 14, ...COLORS[3], delay: 1.7, swayPhase: 5.5, zIndex: 4 },
  { id: 15, x: 82,  y: 8,  size: 12, ...COLORS[0], delay: 1.3, swayPhase: 6.5, zIndex: 4 },
  // Back row - higher up and smaller
  { id: 16, x: 16,  y: 18, size: 10, ...COLORS[2], delay: 2.0, swayPhase: 1,   zIndex: 3 },
  { id: 17, x: 40,  y: 18, size: 11, ...COLORS[4], delay: 2.3, swayPhase: 2,   zIndex: 3 },
  { id: 18, x: 62,  y: 18, size: 10, ...COLORS[1], delay: 2.6, swayPhase: 3,   zIndex: 3 },
  { id: 19, x: 85,  y: 18, size: 9,  ...COLORS[0], delay: 2.8, swayPhase: 4,   zIndex: 3 },
]

function RoseSVG({
  rose, allBloom, instant = false, containerWidth, containerHeight,
}: {
  rose: Rose; allBloom: boolean; instant?: boolean
  containerWidth: number; containerHeight: number
}) {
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
    const t = runBloom(instant ? 1800 : 4000, instant ? 0 : rose.delay * 1000)
    const swayLoop = (now: number) => {
      setSway(Math.sin(now * 0.001 + rose.swayPhase) * 2)
      swayRaf.current = requestAnimationFrame(swayLoop)
    }
    swayRaf.current = requestAnimationFrame(swayLoop)
    return () => { clearTimeout(t); cancelAnimationFrame(rafRef.current); cancelAnimationFrame(swayRaf.current) }
  }, [rose.delay, rose.swayPhase, rose.id, runBloom, instant])

  useEffect(() => {
    if (allBloom) {
      cancelAnimationFrame(rafRef.current)
      const t = runBloom(1800, rose.id * 40)
      return () => { clearTimeout(t); cancelAnimationFrame(rafRef.current) }
    }
  }, [allBloom, rose.id, runBloom])

  if (progress < 0.02 || containerWidth === 0) return null

  // Size in pixels based on container width percentage
  const sizePx = (rose.size / 100) * containerWidth
  const r = sizePx * progress
  const stemH = sizePx * 1.6 * progress

  const color = allBloom ? '#D4538A' : rose.color
  const dark = rose.darkColor
  const light = rose.lightColor
  const uid = `r${rose.id}`

  // Position: x% from left, y% from bottom of garden container
  const leftPx = (rose.x / 100) * containerWidth
  const bottomPx = (rose.y / 100) * containerHeight

  return (
    <div style={{
      position: 'absolute',
      bottom: bottomPx,
      left: leftPx,
      transform: `translateX(-50%) rotate(${sway}deg)`,
      transformOrigin: 'bottom center',
      pointerEvents: 'none',
      zIndex: rose.zIndex,
    }}>
      <svg
        width={r * 2.8}
        height={stemH + r * 1.4}
        viewBox={`${-r * 1.4} ${-r * 1.3} ${r * 2.8} ${stemH + r * 1.4}`}
        overflow="visible"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id={`stem-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1A3A0A" />
            <stop offset="50%" stopColor="#2D6B1A" />
            <stop offset="100%" stopColor="#1A3A0A" />
          </linearGradient>
          {[0,36,72,108,144,180,216,252,288,324].map((_, i) => (
            <radialGradient key={`op${i}`} id={`op-${uid}-${i}`} cx="50%" cy="80%" r="60%">
              <stop offset="0%" stopColor={light} stopOpacity="0.95" />
              <stop offset="60%" stopColor={color} stopOpacity="0.9" />
              <stop offset="100%" stopColor={dark} stopOpacity="0.8" />
            </radialGradient>
          ))}
          {[0,51.4,102.8,154.2,205.6,257,308.4].map((_, i) => (
            <radialGradient key={`mp${i}`} id={`mp-${uid}-${i}`} cx="50%" cy="70%" r="55%">
              <stop offset="0%" stopColor={light} stopOpacity="0.9" />
              <stop offset="50%" stopColor={color} stopOpacity="0.95" />
              <stop offset="100%" stopColor={dark} stopOpacity="0.85" />
            </radialGradient>
          ))}
          <radialGradient id={`center-${uid}`} cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#8B2020" />
            <stop offset="100%" stopColor={dark} />
          </radialGradient>
        </defs>

        {/* Stem */}
        <path
          d={`M 0 ${stemH * 0.98} C ${r*0.1} ${stemH*0.7} ${-r*0.08} ${stemH*0.4} 0 ${r*0.1}`}
          stroke={`url(#stem-${uid})`}
          strokeWidth={Math.max(2, r * 0.08)}
          fill="none" strokeLinecap="round"
        />

        {/* Leaves */}
        {progress > 0.2 && <>
          <ellipse
            cx={-r*0.3} cy={stemH*0.6}
            rx={r*0.38*Math.min((progress-0.2)/0.5,1)}
            ry={r*0.16*Math.min((progress-0.2)/0.5,1)}
            fill="#2D6B1A"
            transform={`rotate(-42, ${-r*0.3}, ${stemH*0.6})`}
          />
          <ellipse
            cx={r*0.28} cy={stemH*0.38}
            rx={r*0.32*Math.min((progress-0.2)/0.5,1)}
            ry={r*0.14*Math.min((progress-0.2)/0.5,1)}
            fill="#3A7A28"
            transform={`rotate(38, ${r*0.28}, ${stemH*0.38})`}
          />
        </>}

        {/* Rose head */}
        <g>
          {/* Sepals */}
          {[0,72,144,216,288].map((deg, i) => {
            const rad = (deg*Math.PI)/180
            const sp = Math.min(progress*2.5,1)
            return <ellipse key={i}
              cx={Math.cos(rad)*r*0.32*sp} cy={Math.sin(rad)*r*0.32*sp+r*0.18}
              rx={r*0.1*sp} ry={r*0.28*sp}
              fill="#2A5A14"
              transform={`rotate(${deg+15}, ${Math.cos(rad)*r*0.32*sp}, ${Math.sin(rad)*r*0.32*sp+r*0.18})`}
            />
          })}

          {/* Outer petals */}
          {progress > 0.45 && [0,36,72,108,144,180,216,252,288,324].map((deg, i) => {
            const p2 = Math.min((progress-0.45)/0.55,1)
            const rad = (deg*Math.PI)/180
            return <g key={i} transform={`translate(${Math.cos(rad)*r*0.76*p2}, ${Math.sin(rad)*r*0.76*p2}) rotate(${deg})`}>
              <ellipse rx={r*0.32} ry={r*0.52} fill={`url(#op-${uid}-${i})`} opacity={0.9*p2} />
            </g>
          })}

          {/* Mid petals */}
          {progress > 0.28 && [0,51.4,102.8,154.2,205.6,257,308.4].map((deg, i) => {
            const p2 = Math.min((progress-0.28)/0.72,1)
            const rad = (deg*Math.PI)/180
            return <g key={i} transform={`translate(${Math.cos(rad)*r*0.44*p2}, ${Math.sin(rad)*r*0.44*p2}) rotate(${deg})`}>
              <ellipse rx={r*0.24} ry={r*0.42} fill={`url(#mp-${uid}-${i})`} opacity={0.95*p2} />
            </g>
          })}

          {/* Inner petals */}
          {[0,72,144,216,288].map((deg, i) => {
            const rad = (deg*Math.PI)/180
            return <g key={i} transform={`translate(${Math.cos(rad)*r*0.2*progress}, ${Math.sin(rad)*r*0.2*progress}) rotate(${deg})`}>
              <ellipse rx={r*0.17*progress} ry={r*0.3*progress} fill={dark} opacity={0.95*progress} />
            </g>
          })}

          {/* Center */}
          <circle r={r*0.15*progress} fill={`url(#center-${uid})`} opacity={progress} />
          {progress > 0.7 && [0,60,120,180,240,300].map((deg, i) => {
            const rad = (deg*Math.PI)/180
            return <circle key={i}
              cx={Math.cos(rad)*r*0.08} cy={Math.sin(rad)*r*0.08}
              r={r*0.025} fill="#FFD080"
              opacity={Math.min((progress-0.7)/0.3,1)*0.9}
            />
          })}
          <circle r={r*0.6*progress} fill={color} opacity={0.05*progress} />
        </g>
      </svg>
    </div>
  )
}

let nextTapId = 1000

export function FlowerGardenScene() {
  const nextScene = useAppStore((s) => s.nextScene)
  const markComplete = useAppStore((s) => s.markSceneComplete)
  const [allBloom, setAllBloom] = useState(false)
  const [tapRoses, setTapRoses] = useState<Rose[]>([])
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([])
  const heartIdRef = useRef(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const gardenRef = useRef<HTMLDivElement>(null)
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 })

  // Measure the garden container
  useEffect(() => {
    const measure = () => {
      if (gardenRef.current) {
        setContainerSize({
          width: gardenRef.current.offsetWidth,
          height: gardenRef.current.offsetHeight,
        })
      }
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement
    if (target.closest('button')) return

    // Heart effect
    const hid = heartIdRef.current++
    setHearts((prev) => [...prev, { id: hid, x: e.clientX, y: e.clientY }])
    setTimeout(() => setHearts((prev) => prev.filter((h) => h.id !== hid)), 1500)

    // Spawn new rose at tap position
    if (!gardenRef.current) return
    const rect = gardenRef.current.getBoundingClientRect()
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100
    const fromBottom = rect.bottom - e.clientY
    const yPercent = Math.max(0, Math.min((fromBottom / rect.height) * 100, 30))
    const colorSet = COLORS[Math.floor(Math.random() * COLORS.length)]

    const newRose: Rose = {
      id: nextTapId++,
      x: Math.max(5, Math.min(xPercent, 95)),
      y: yPercent,
      size: 14 + Math.random() * 8,
      ...colorSet,
      delay: 0,
      swayPhase: Math.random() * Math.PI * 2,
      zIndex: 6,
    }
    setTapRoses((prev) => [...prev, newRose])
  }, [])

  const handleContinue = () => {
    markComplete('flower-garden')
    nextScene()
  }

  return (
    <div
      ref={containerRef}
      className="scene-container"
      onClick={handleClick}
      style={{
        background: 'radial-gradient(ellipse at 50% 110%, #3D0A18 0%, #200810 30%, #0F0308 65%, #050108 100%)',
        overflow: 'hidden',
        cursor: 'crosshair',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <FloatingPetals count={15} />
      <GlowParticles count={15} />

      {/* Top content area */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        padding: '44px 24px 16px',
        textAlign: 'center',
        flexShrink: 0,
      }}>
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 4, repeat: Infinity }}
          style={{ fontSize: '0.65rem', letterSpacing: '0.3em', color: '#D4AF7A', textTransform: 'uppercase', fontFamily: 'Lora, serif', marginBottom: '8px' }}
        >
          Scene I — The Garden
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="font-serif-display"
          style={{ fontSize: 'clamp(1.2rem, 5vw, 2.4rem)', color: '#FDF6EC', textShadow: '0 2px 20px rgba(0,0,0,0.9)' }}
        >
          Every flower reminds me of you.
        </motion.h2>
      </div>

      {/* Garden area - takes all remaining space between title and buttons */}
      <div
        ref={gardenRef}
        style={{
          flex: 1,
          position: 'relative',
          zIndex: 3,
          overflow: 'hidden',
        }}
      >
        {/* Ground */}
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          height: '50px',
          background: 'linear-gradient(to top, #080108 0%, #100308 60%, transparent 100%)',
          zIndex: 2,
        }} />

        {BASE_ROSES.map((rose) => (
          <RoseSVG
            key={rose.id}
            rose={rose}
            allBloom={allBloom}
            containerWidth={containerSize.width}
            containerHeight={containerSize.height}
          />
        ))}
        {tapRoses.map((rose) => (
          <RoseSVG
            key={rose.id}
            rose={rose}
            allBloom={allBloom}
            instant
            containerWidth={containerSize.width}
            containerHeight={containerSize.height}
          />
        ))}
      </div>

      {/* Bottom buttons */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        padding: '16px 24px 40px',
        flexShrink: 0,
        background: 'linear-gradient(to top, rgba(5,1,8,0.95) 0%, rgba(5,1,8,0.7) 60%, transparent 100%)',
      }}>
        {!allBloom && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 3 }}
            onClick={(e) => { e.stopPropagation(); setAllBloom(true); markComplete('flower-garden') }}
            whileTap={{ scale: 0.95 }}
            style={{
              background: 'rgba(107,27,42,0.6)',
              border: '1px solid rgba(232,113,138,0.6)',
              borderRadius: '24px',
              padding: '10px 24px',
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
          style={{ color: '#FDF6EC', fontSize: '0.72rem', fontFamily: 'Lora, serif' }}
        >
          Tap anywhere to grow a new flower 🌹
        </motion.p>
      </div>

      {/* Heart effects */}
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.div
            key={h.id}
            initial={{ opacity: 1, scale: 0.5, x: '-50%', y: 0 }}
            animate={{ opacity: 0, scale: 2.5, y: -80 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              left: h.x, top: h.y,
              zIndex: 20,
              pointerEvents: 'none',
              color: '#E8718A',
              fontSize: '1.8rem',
              textShadow: '0 0 15px rgba(232,113,138,1)',
            }}
          >
            ♥
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
