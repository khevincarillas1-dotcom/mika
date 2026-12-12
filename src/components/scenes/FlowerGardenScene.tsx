import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'

interface Rose {
  id: number
  x: number        // percent from left
  bottomPx: number // pixels from bottom
  size: number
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

// Sizes are now in vw units (viewport width) so they scale on any screen
// Mobile (375px): 12vw = 45px, Desktop (1440px): 12vw = 173px
const BASE_ROSES: Rose[] = [
  // Front row
  { id: 0,  x: 3,   bottomPx: 0,  size: 13, ...COLORS[0], delay: 0.0, swayPhase: 0,   zIndex: 5 },
  { id: 1,  x: 13,  bottomPx: 0,  size: 11, ...COLORS[1], delay: 0.5, swayPhase: 1,   zIndex: 5 },
  { id: 2,  x: 22,  bottomPx: 0,  size: 14, ...COLORS[2], delay: 0.3, swayPhase: 2,   zIndex: 5 },
  { id: 3,  x: 33,  bottomPx: 0,  size: 12, ...COLORS[3], delay: 0.8, swayPhase: 3,   zIndex: 5 },
  { id: 4,  x: 43,  bottomPx: 0,  size: 15, ...COLORS[4], delay: 0.1, swayPhase: 4,   zIndex: 5 },
  { id: 5,  x: 54,  bottomPx: 0,  size: 13, ...COLORS[0], delay: 0.6, swayPhase: 5,   zIndex: 5 },
  { id: 6,  x: 64,  bottomPx: 0,  size: 14, ...COLORS[2], delay: 0.4, swayPhase: 6,   zIndex: 5 },
  { id: 7,  x: 75,  bottomPx: 0,  size: 11, ...COLORS[1], delay: 0.9, swayPhase: 7,   zIndex: 5 },
  { id: 8,  x: 85,  bottomPx: 0,  size: 13, ...COLORS[3], delay: 0.2, swayPhase: 8,   zIndex: 5 },
  { id: 9,  x: 95,  bottomPx: 0,  size: 11, ...COLORS[4], delay: 0.7, swayPhase: 9,   zIndex: 5 },
  // Mid row
  { id: 10, x: 7,   bottomPx: 0,  size: 9,  ...COLORS[1], delay: 1.2, swayPhase: 0.5, zIndex: 4 },
  { id: 11, x: 19,  bottomPx: 0,  size: 10, ...COLORS[0], delay: 1.5, swayPhase: 1.5, zIndex: 4 },
  { id: 12, x: 31,  bottomPx: 0,  size: 9,  ...COLORS[2], delay: 1.0, swayPhase: 2.5, zIndex: 4 },
  { id: 13, x: 47,  bottomPx: 0,  size: 10, ...COLORS[4], delay: 1.4, swayPhase: 3.5, zIndex: 4 },
  { id: 14, x: 59,  bottomPx: 0,  size: 9,  ...COLORS[1], delay: 1.1, swayPhase: 4.5, zIndex: 4 },
  { id: 15, x: 70,  bottomPx: 0,  size: 9,  ...COLORS[3], delay: 1.7, swayPhase: 5.5, zIndex: 4 },
  { id: 16, x: 82,  bottomPx: 0,  size: 10, ...COLORS[0], delay: 1.3, swayPhase: 6.5, zIndex: 4 },
  // Back row
  { id: 17, x: 25,  bottomPx: 0,  size: 7,  ...COLORS[2], delay: 2.0, swayPhase: 1,   zIndex: 3 },
  { id: 18, x: 50,  bottomPx: 0,  size: 8,  ...COLORS[4], delay: 2.3, swayPhase: 2,   zIndex: 3 },
  { id: 19, x: 74,  bottomPx: 0,  size: 7,  ...COLORS[1], delay: 2.6, swayPhase: 3,   zIndex: 3 },
]

function RoseSVG({ rose, allBloom, instant = false }: { rose: Rose; allBloom: boolean; instant?: boolean }) {
  const [progress, setProgress] = useState(0)
  const rafRef = useRef<number>(0)
  const startRef = useRef<number | null>(null)
  const [sway, setSway] = useState(0)
  const swayRaf = useRef<number>(0)

  // Convert vw to px — responsive on any screen size
  const px = (rose.size / 100) * window.innerWidth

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
    const duration = instant ? 1800 : 4000
    const delay = instant ? 0 : rose.delay * 1000
    const t = runBloom(duration, delay)
    const swayLoop = (now: number) => {
      setSway(Math.sin(now * 0.001 + rose.swayPhase) * 2.5)
      swayRaf.current = requestAnimationFrame(swayLoop)
    }
    swayRaf.current = requestAnimationFrame(swayLoop)
    return () => { clearTimeout(t); cancelAnimationFrame(rafRef.current); cancelAnimationFrame(swayRaf.current) }
  }, [rose.delay, rose.swayPhase, runBloom, instant])

  useEffect(() => {
    if (allBloom) {
      cancelAnimationFrame(rafRef.current)
      const t = runBloom(1800, rose.id * 40)
      return () => { clearTimeout(t); cancelAnimationFrame(rafRef.current) }
    }
  }, [allBloom, rose.id, runBloom])

  if (progress < 0.02) return null

  const r = px * progress
  const stemH = px * 1.7 * progress
  const color = allBloom ? '#D4538A' : rose.color
  const dark = rose.darkColor
  const light = rose.lightColor
  const uid = `r${rose.id}`

  return (
    <div style={{
      position: 'absolute',
      bottom: rose.bottomPx,
      left: `${rose.x}%`,
      transform: `translateX(-50%) rotate(${sway}deg)`,
      transformOrigin: 'bottom center',
      pointerEvents: 'none',
      zIndex: rose.zIndex,
    }}>
      <svg
        width={r * 2.8}
        height={stemH + r * 1.5}
        viewBox={`${-r * 1.4} ${-r * 1.3} ${r * 2.8} ${stemH + r * 1.5}`}
        overflow="visible"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id={`stem-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1A3A0A" />
            <stop offset="50%" stopColor="#2D6B1A" />
            <stop offset="100%" stopColor="#1A3A0A" />
          </linearGradient>
          <linearGradient id={`leaf1-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3A8A20" />
            <stop offset="100%" stopColor="#1A4A0A" />
          </linearGradient>
          <linearGradient id={`leaf2-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2D7A18" />
            <stop offset="100%" stopColor="#1A4A0A" />
          </linearGradient>
          <radialGradient id={`center-${uid}`} cx="40%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#8B2020" />
            <stop offset="100%" stopColor={dark} />
          </radialGradient>
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((_, i) => (
            <radialGradient key={i} id={`op-${uid}-${i}`} cx="50%" cy="80%" r="60%">
              <stop offset="0%" stopColor={light} stopOpacity="0.95" />
              <stop offset="60%" stopColor={color} stopOpacity="0.9" />
              <stop offset="100%" stopColor={dark} stopOpacity="0.8" />
            </radialGradient>
          ))}
          {[0, 51.4, 102.8, 154.2, 205.6, 257, 308.4].map((_, i) => (
            <radialGradient key={i} id={`mp-${uid}-${i}`} cx="50%" cy="70%" r="55%">
              <stop offset="0%" stopColor={light} stopOpacity="0.9" />
              <stop offset="50%" stopColor={color} stopOpacity="0.95" />
              <stop offset="100%" stopColor={dark} stopOpacity="0.85" />
            </radialGradient>
          ))}
        </defs>

        {/* Stem */}
        <path
          d={`M 0 ${stemH * 0.98} C ${r * 0.1} ${stemH * 0.7} ${-r * 0.08} ${stemH * 0.4} 0 ${r * 0.1}`}
          stroke={`url(#stem-${uid})`}
          strokeWidth={Math.max(3, r * 0.09)}
          fill="none" strokeLinecap="round"
        />

        {/* Thorns */}
        {progress > 0.3 && <>
          <path d={`M ${-r*0.03} ${stemH*0.65} L ${-r*0.28} ${stemH*0.58} L ${-r*0.02} ${stemH*0.55}`} fill="#1A3A0A" />
          <path d={`M ${r*0.02} ${stemH*0.42} L ${r*0.25} ${stemH*0.35} L ${r*0.01} ${stemH*0.32}`} fill="#1A3A0A" />
        </>}

        {/* Leaves */}
        {progress > 0.2 && <>
          <g transform={`translate(${-r*0.05}, ${stemH*0.62}) rotate(-42)`}>
            <ellipse rx={r*0.42*Math.min((progress-0.2)/0.5,1)} ry={r*0.18*Math.min((progress-0.2)/0.5,1)} fill={`url(#leaf1-${uid})`} />
            <line x1={-r*0.35} y1="0" x2={r*0.35} y2="0" stroke="#1A4A0A" strokeWidth="0.6" opacity="0.5" strokeDasharray="2,2" />
          </g>
          <g transform={`translate(${r*0.05}, ${stemH*0.4}) rotate(38)`}>
            <ellipse rx={r*0.36*Math.min((progress-0.2)/0.5,1)} ry={r*0.15*Math.min((progress-0.2)/0.5,1)} fill={`url(#leaf2-${uid})`} />
          </g>
        </>}

        {/* Rose head */}
        <g>
          {/* Sepals */}
          {[0, 72, 144, 216, 288].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            const sp = Math.min(progress * 2.5, 1)
            return (
              <ellipse key={i}
                cx={Math.cos(rad)*r*0.34*sp} cy={Math.sin(rad)*r*0.34*sp + r*0.2}
                rx={r*0.11*sp} ry={r*0.3*sp}
                fill="#2A5A14"
                transform={`rotate(${deg+15}, ${Math.cos(rad)*r*0.34*sp}, ${Math.sin(rad)*r*0.34*sp+r*0.2})`}
                opacity={0.95}
              />
            )
          })}

          {/* Outer petals */}
          {progress > 0.45 && [0,36,72,108,144,180,216,252,288,324].map((deg, i) => {
            const p2 = Math.min((progress-0.45)/0.55, 1)
            const rad = (deg * Math.PI) / 180
            const dist = r * 0.76 * p2
            const tilt = Math.cos(rad) * 0.4 * p2
            return (
              <g key={i} transform={`translate(${Math.cos(rad)*dist}, ${Math.sin(rad)*dist}) rotate(${deg})`}>
                <ellipse rx={r*0.33} ry={r*0.54} fill={`url(#op-${uid}-${i})`} opacity={0.9*p2} transform={`rotate(${tilt*15}, 0, ${r*0.5})`} />
                <line x1="0" y1={-r*0.1} x2="0" y2={r*0.42} stroke={dark} strokeWidth="0.4" opacity={0.25*p2} />
              </g>
            )
          })}

          {/* Mid petals */}
          {progress > 0.28 && [0,51.4,102.8,154.2,205.6,257,308.4].map((deg, i) => {
            const p2 = Math.min((progress-0.28)/0.72, 1)
            const rad = (deg * Math.PI) / 180
            const dist = r * 0.46 * p2
            return (
              <g key={i} transform={`translate(${Math.cos(rad)*dist}, ${Math.sin(rad)*dist}) rotate(${deg})`}>
                <ellipse rx={r*0.26} ry={r*0.44} fill={`url(#mp-${uid}-${i})`} opacity={0.95*p2} />
              </g>
            )
          })}

          {/* Inner petals */}
          {[0,72,144,216,288].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            const dist = r * 0.22 * progress
            return (
              <g key={i} transform={`translate(${Math.cos(rad)*dist}, ${Math.sin(rad)*dist}) rotate(${deg})`}>
                <ellipse rx={r*0.18*progress} ry={r*0.32*progress} fill={dark} opacity={0.95*progress} />
              </g>
            )
          })}

          {/* Center */}
          <circle r={r*0.16*progress} fill={`url(#center-${uid})`} opacity={progress} />
          {progress > 0.7 && [0,60,120,180,240,300].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            return (
              <circle key={i}
                cx={Math.cos(rad)*r*0.09} cy={Math.sin(rad)*r*0.09}
                r={r*0.028}
                fill="#FFD080"
                opacity={Math.min((progress-0.7)/0.3,1)*0.9}
              />
            )
          })}

          {/* Glow */}
          <circle r={r*0.7*progress} fill={color} opacity={0.05*progress} />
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

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement
    if (target.closest('button')) return

    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return

    // Spawn heart
    const hid = heartIdRef.current++
    setHearts((prev) => [...prev, { id: hid, x: e.clientX, y: e.clientY }])
    setTimeout(() => setHearts((prev) => prev.filter((h) => h.id !== hid)), 1500)

    // Spawn new rose at tap position
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100
    const bottomPx = Math.max(0, rect.bottom - e.clientY - 20)
    const colorSet = COLORS[Math.floor(Math.random() * COLORS.length)]
    const newRose: Rose = {
      id: nextTapId++,
      x: xPercent,
      bottomPx: Math.min(bottomPx, 60),
      size: 8 + Math.random() * 6, // 8–14vw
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
      }}
    >
      <FloatingPetals count={22} />
      <GlowParticles count={22} />

      {/* Garden container */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '85%', zIndex: 3 }}>
        {/* Base roses */}
        {BASE_ROSES.map((rose) => (
          <RoseSVG key={rose.id} rose={rose} allBloom={allBloom} />
        ))}
        {/* Tap-spawned roses */}
        {tapRoses.map((rose) => (
          <RoseSVG key={rose.id} rose={rose} allBloom={allBloom} instant />
        ))}
      </div>

      {/* Ground */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '65px', background: 'linear-gradient(to top, #080108 0%, #100308 60%, transparent 100%)', zIndex: 5, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '55px', left: 0, right: 0, height: '100px', background: 'linear-gradient(to top, rgba(20,3,10,0.5) 0%, transparent 100%)', zIndex: 4, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '30%', background: 'linear-gradient(to bottom, rgba(5,1,8,0.9) 0%, transparent 100%)', zIndex: 4, pointerEvents: 'none' }} />

      {/* Heart effects */}
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.div
            key={h.id}
            initial={{ opacity: 1, scale: 0.5, x: '-50%', y: 0 }}
            animate={{ opacity: 0, scale: 2.5, y: -100 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ position: 'fixed', left: h.x, top: h.y, zIndex: 20, pointerEvents: 'none', color: '#E8718A', fontSize: '2rem', textShadow: '0 0 20px rgba(232,113,138,1)' }}
          >
            ♥
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Content */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '40px 24px 60px', pointerEvents: 'none' }}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 1 }} style={{ textAlign: 'center' }}>
          <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 4, repeat: Infinity }} style={{ fontSize: '0.7rem', letterSpacing: '0.3em', color: '#D4AF7A', textTransform: 'uppercase', fontFamily: 'Lora, serif', marginBottom: '8px' }}>
            Scene I — The Garden
          </motion.div>
          <h2 className="font-serif-display glow-rose" style={{ fontSize: 'clamp(1.4rem, 5vw, 2.8rem)', color: '#FDF6EC', textShadow: '0 2px 30px rgba(0,0,0,0.9)' }}>
            Every flower reminds me of you.
          </h2>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', pointerEvents: 'auto' }}>
          {!allBloom && (
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }}
              onClick={(e) => { e.stopPropagation(); setAllBloom(true); markComplete('flower-garden') }}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              style={{ background: 'rgba(107,27,42,0.6)', border: '1px solid rgba(232,113,138,0.6)', borderRadius: '24px', padding: '10px 28px', color: '#F5C2CB', fontFamily: 'Cormorant Garamond, serif', fontSize: '1rem', cursor: 'pointer', backdropFilter: 'blur(12px)', letterSpacing: '0.08em' }}
            >
              ✦ Bloom All Flowers
            </motion.button>
          )}
          <ContinueButton label="Continue Our Story" onClick={handleContinue} />
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} transition={{ delay: 4 }} style={{ color: '#FDF6EC', fontSize: '0.75rem', fontFamily: 'Lora, serif', letterSpacing: '0.08em' }}>
            Tap anywhere to grow a new flower 🌹
          </motion.p>
        </div>
      </div>
    </div>
  )
}
