import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'

interface Rose {
  id: number
  x: number      // pixels from left
  size: number   // base size
  color: string
  delay: number
  row: 'front' | 'mid' | 'back'
}

const ROSES: Rose[] = [
  // Front row - large, bottom
  { id: 0, x: 5,   size: 110, color: '#8B0000', delay: 0.0, row: 'front' },
  { id: 1, x: 16,  size: 95,  color: '#E8718A', delay: 0.5, row: 'front' },
  { id: 2, x: 28,  size: 120, color: '#C41E3A', delay: 0.3, row: 'front' },
  { id: 3, x: 40,  size: 100, color: '#D4538A', delay: 0.8, row: 'front' },
  { id: 4, x: 50,  size: 130, color: '#C41E3A', delay: 0.1, row: 'front' },
  { id: 5, x: 61,  size: 105, color: '#9B1030', delay: 0.6, row: 'front' },
  { id: 6, x: 72,  size: 115, color: '#E8718A', delay: 0.4, row: 'front' },
  { id: 7, x: 83,  size: 90,  color: '#C41E3A', delay: 0.9, row: 'front' },
  { id: 8, x: 92,  size: 100, color: '#8B0000', delay: 0.2, row: 'front' },
  // Mid row
  { id: 9,  x: 10,  size: 80, color: '#C41E3A', delay: 1.2, row: 'mid' },
  { id: 10, x: 23,  size: 85, color: '#E8718A', delay: 1.5, row: 'mid' },
  { id: 11, x: 36,  size: 75, color: '#8B0000', delay: 1.0, row: 'mid' },
  { id: 12, x: 50,  size: 90, color: '#D4538A', delay: 1.3, row: 'mid' },
  { id: 13, x: 63,  size: 80, color: '#C41E3A', delay: 1.6, row: 'mid' },
  { id: 14, x: 76,  size: 85, color: '#F5C2CB', delay: 1.1, row: 'mid' },
  { id: 15, x: 88,  size: 75, color: '#E8718A', delay: 1.8, row: 'mid' },
  // Back row - small
  { id: 16, x: 18, size: 60, color: '#8B0000', delay: 2.0, row: 'back' },
  { id: 17, x: 44, size: 65, color: '#C41E3A', delay: 2.2, row: 'back' },
  { id: 18, x: 68, size: 60, color: '#E8718A', delay: 2.4, row: 'back' },
]

function RoseFlower({ rose, allBloom }: { rose: Rose; allBloom: boolean }) {
  const [progress, setProgress] = useState(0)
  const rafRef = useRef<number>(0)
  const startRef = useRef<number | null>(null)

  const runAnimation = useCallback((duration: number, delayMs: number) => {
    startRef.current = null
    setProgress(0)
    const timeout = setTimeout(() => {
      const animate = (now: number) => {
        if (startRef.current === null) startRef.current = now
        const p = Math.min((now - startRef.current) / duration, 1)
        const eased = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p
        setProgress(eased)
        if (p < 1) rafRef.current = requestAnimationFrame(animate)
      }
      rafRef.current = requestAnimationFrame(animate)
    }, delayMs)
    return timeout
  }, [])

  useEffect(() => {
    const t = runAnimation(3500, rose.delay * 1000)
    return () => { clearTimeout(t); cancelAnimationFrame(rafRef.current) }
  }, [rose.delay, runAnimation])

  useEffect(() => {
    if (allBloom) {
      cancelAnimationFrame(rafRef.current)
      const t = runAnimation(1800, rose.id * 60)
      return () => { clearTimeout(t); cancelAnimationFrame(rafRef.current) }
    }
  }, [allBloom, rose.id, runAnimation])

  const s = rose.size * progress
  const stemH = rose.size * 1.4 * progress
  const color = allBloom ? '#E8718A' : rose.color
  const dark = '#7A0D1A'
  const light = '#F8B4C8'
  const green = '#2D6B1A'

  if (progress < 0.02) return null

  // Row-based vertical position
  const bottomOffset = rose.row === 'front' ? 0 : rose.row === 'mid' ? 30 : 55

  return (
    <div style={{
      position: 'absolute',
      bottom: bottomOffset,
      left: `${rose.x}%`,
      transform: 'translateX(-50%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      pointerEvents: 'none',
    }}>
      <svg
        width={s * 2.2}
        height={stemH + s * 1.1}
        viewBox={`${-s * 1.1} ${-s * 1.1} ${s * 2.2} ${stemH + s * 1.1}`}
        overflow="visible"
      >
        {/* Stem */}
        <path
          d={`M 0 ${stemH * 0.95} Q ${s * 0.15} ${stemH * 0.5} 0 0`}
          stroke={green}
          strokeWidth={Math.max(2, s * 0.06)}
          fill="none"
          strokeLinecap="round"
        />

        {/* Left leaf */}
        {progress > 0.2 && (
          <ellipse
            cx={-s * 0.35}
            cy={stemH * 0.55}
            rx={s * 0.3 * Math.min((progress - 0.2) / 0.4, 1)}
            ry={s * 0.14 * Math.min((progress - 0.2) / 0.4, 1)}
            fill={green}
            transform={`rotate(-35, ${-s * 0.35}, ${stemH * 0.55})`}
          />
        )}

        {/* Right leaf */}
        {progress > 0.3 && (
          <ellipse
            cx={s * 0.35}
            cy={stemH * 0.35}
            rx={s * 0.28 * Math.min((progress - 0.3) / 0.4, 1)}
            ry={s * 0.12 * Math.min((progress - 0.3) / 0.4, 1)}
            fill="#3A7A28"
            transform={`rotate(35, ${s * 0.35}, ${stemH * 0.35})`}
          />
        )}

        {/* Rose head group at top of stem */}
        <g transform={`translate(0, 0)`}>
          {/* Sepal */}
          {[0, 72, 144, 216, 288].map((deg, i) => {
            const r = (deg * Math.PI) / 180
            const sp = Math.min(progress * 2, 1)
            return (
              <ellipse key={`sp-${i}`}
                cx={Math.cos(r) * s * 0.28 * sp}
                cy={Math.sin(r) * s * 0.28 * sp + s * 0.15}
                rx={s * 0.12 * sp} ry={s * 0.25 * sp}
                fill={green} opacity={0.9}
                transform={`rotate(${deg}, ${Math.cos(r) * s * 0.28 * sp}, ${Math.sin(r) * s * 0.28 * sp + s * 0.15})`}
              />
            )
          })}

          {/* Outer petals */}
          {progress > 0.5 && [0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg, i) => {
            const p2 = Math.min((progress - 0.5) / 0.5, 1)
            const r = (deg * Math.PI) / 180
            const dist = s * 0.6 * p2
            return (
              <ellipse key={`op-${i}`}
                cx={Math.cos(r) * dist} cy={Math.sin(r) * dist}
                rx={s * 0.28} ry={s * 0.44}
                fill={light} opacity={0.8 * p2}
                transform={`rotate(${deg}, ${Math.cos(r) * dist}, ${Math.sin(r) * dist})`}
              />
            )
          })}

          {/* Mid petals */}
          {progress > 0.3 && [0, 60, 120, 180, 240, 300].map((deg, i) => {
            const p2 = Math.min((progress - 0.3) / 0.7, 1)
            const r = (deg * Math.PI) / 180
            const dist = s * 0.38 * p2
            return (
              <ellipse key={`mp-${i}`}
                cx={Math.cos(r) * dist} cy={Math.sin(r) * dist}
                rx={s * 0.22} ry={s * 0.36}
                fill={color} opacity={0.92 * p2}
                transform={`rotate(${deg}, ${Math.cos(r) * dist}, ${Math.sin(r) * dist})`}
              />
            )
          })}

          {/* Inner petals */}
          {[0, 72, 144, 216, 288].map((deg, i) => {
            const r = (deg * Math.PI) / 180
            const dist = s * 0.18 * progress
            return (
              <ellipse key={`ip-${i}`}
                cx={Math.cos(r) * dist} cy={Math.sin(r) * dist}
                rx={s * 0.16} ry={s * 0.25}
                fill={dark} opacity={progress}
                transform={`rotate(${deg}, ${Math.cos(r) * dist}, ${Math.sin(r) * dist})`}
              />
            )
          })}

          {/* Center */}
          <circle r={s * 0.13 * progress} fill={dark} opacity={progress} />
          <circle r={s * 0.06 * progress} fill="#FFD0A0" opacity={progress * 0.9} />

          {/* Glow */}
          <circle r={s * 0.5 * progress} fill={color} opacity={0.06 * progress} />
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
        background: 'radial-gradient(ellipse at 50% 100%, #3D0A18 0%, #1A0510 40%, #0A0208 75%, #050108 100%)',
        overflow: 'hidden',
      }}
    >
      <FloatingPetals count={20} />
      <GlowParticles count={20} />

      {/* Flower garden */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '70%',
        zIndex: 3,
      }}>
        {ROSES.map((rose) => (
          <RoseFlower key={rose.id} rose={rose} allBloom={allBloom} />
        ))}
      </div>

      {/* Ground */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '80px',
        background: 'linear-gradient(to top, #0A0208 0%, #150508 40%, transparent 100%)',
        zIndex: 4,
        pointerEvents: 'none',
      }} />

      {/* Top vignette */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: '30%',
        background: 'linear-gradient(to bottom, rgba(5,1,8,0.85) 0%, transparent 100%)',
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

      {/* Content overlay */}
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
        {/* Title */}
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

        {/* Buttons */}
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
