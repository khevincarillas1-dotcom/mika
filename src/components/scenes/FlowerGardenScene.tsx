import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'

interface Rose {
  id: number
  x: number
  y: number
  scale: number
  color: string
  delay: number
  stemHeight: number
  swayOffset: number
}

const ROSES: Rose[] = [
  { id: 0, x: 5, y: 75, scale: 1.3, color: '#C41E3A', delay: 0, stemHeight: 120, swayOffset: 0 },
  { id: 1, x: 15, y: 80, scale: 1.0, color: '#E8718A', delay: 0.4, stemHeight: 90, swayOffset: 0.5 },
  { id: 2, x: 25, y: 72, scale: 1.4, color: '#8B0000', delay: 0.8, stemHeight: 130, swayOffset: 1 },
  { id: 3, x: 36, y: 78, scale: 1.1, color: '#D4538A', delay: 1.2, stemHeight: 100, swayOffset: 1.5 },
  { id: 4, x: 47, y: 70, scale: 1.5, color: '#C41E3A', delay: 0.3, stemHeight: 140, swayOffset: 2 },
  { id: 5, x: 58, y: 76, scale: 1.2, color: '#E8718A', delay: 1.0, stemHeight: 110, swayOffset: 2.5 },
  { id: 6, x: 68, y: 73, scale: 1.4, color: '#9B1030', delay: 0.6, stemHeight: 125, swayOffset: 3 },
  { id: 7, x: 78, y: 79, scale: 1.1, color: '#F5C2CB', delay: 1.4, stemHeight: 95, swayOffset: 3.5 },
  { id: 8, x: 88, y: 74, scale: 1.3, color: '#C41E3A', delay: 0.2, stemHeight: 120, swayOffset: 4 },
  { id: 9, x: 93, y: 80, scale: 0.9, color: '#E8718A', delay: 1.6, stemHeight: 85, swayOffset: 4.5 },
  // Second row (smaller, behind)
  { id: 10, x: 10, y: 65, scale: 0.8, color: '#8B0000', delay: 1.8, stemHeight: 80, swayOffset: 1.2 },
  { id: 11, x: 30, y: 62, scale: 0.9, color: '#C41E3A', delay: 2.0, stemHeight: 90, swayOffset: 2.2 },
  { id: 12, x: 52, y: 60, scale: 1.0, color: '#E8718A', delay: 1.5, stemHeight: 100, swayOffset: 3.2 },
  { id: 13, x: 72, y: 63, scale: 0.85, color: '#D4538A', delay: 2.2, stemHeight: 85, swayOffset: 4.2 },
  { id: 14, x: 90, y: 65, scale: 0.8, color: '#8B0000', delay: 2.4, stemHeight: 80, swayOffset: 5.2 },
]

function RoseSVG({ rose, allBloom }: { rose: Rose; allBloom: boolean }) {
  const [progress, setProgress] = useState(0)
  const startRef = useRef<number | null>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const startDelay = setTimeout(() => {
      const animate = (now: number) => {
        if (startRef.current === null) startRef.current = now
        const elapsed = (now - startRef.current) / 3500
        const p = Math.min(elapsed, 1)
        const eased = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p
        setProgress(eased)
        if (eased < 1) rafRef.current = requestAnimationFrame(animate)
      }
      rafRef.current = requestAnimationFrame(animate)
    }, rose.delay * 1000)

    return () => {
      clearTimeout(startDelay)
      cancelAnimationFrame(rafRef.current)
    }
  }, [rose.delay])

  // Reset when allBloom triggered
  useEffect(() => {
    if (allBloom) {
      startRef.current = null
      setProgress(0)
      const animate = (now: number) => {
        if (startRef.current === null) startRef.current = now
        const elapsed = (now - startRef.current) / 2000
        const p = Math.min(elapsed, 1)
        setProgress(p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p)
        if (p < 1) rafRef.current = requestAnimationFrame(animate)
      }
      const t = setTimeout(() => { rafRef.current = requestAnimationFrame(animate) }, rose.id * 80)
      return () => clearTimeout(t)
    }
  }, [allBloom, rose.id])

  const stemH = progress * rose.stemHeight
  const roseSize = progress * 38 * rose.scale
  const color = allBloom ? '#E8718A' : rose.color
  const darkColor = '#6B0D1A'
  const lightColor = '#F5A0B5'

  return (
    <g transform={`translate(${rose.x}%, 100%)`} style={{ overflow: 'visible' }}>
      {/* Stem */}
      {progress > 0.02 && (
        <motion.line
          x1="0" y1="0"
          x2={Math.sin(rose.swayOffset) * 8}
          y2={-stemH}
          stroke="#2A5A1A"
          strokeWidth={2.5 * rose.scale}
          strokeLinecap="round"
        />
      )}

      {/* Leaves */}
      {progress > 0.25 && (
        <>
          <ellipse
            cx={-12 * rose.scale}
            cy={-stemH * 0.4}
            rx={10 * progress * rose.scale}
            ry={5 * progress * rose.scale}
            fill="#3A7A28"
            transform={`rotate(-40, ${-12 * rose.scale}, ${-stemH * 0.4})`}
          />
          <ellipse
            cx={12 * rose.scale}
            cy={-stemH * 0.6}
            rx={9 * progress * rose.scale}
            ry={4 * progress * rose.scale}
            fill="#2D6B1A"
            transform={`rotate(40, ${12 * rose.scale}, ${-stemH * 0.6})`}
          />
        </>
      )}

      {/* Rose head */}
      {progress > 0.1 && (
        <g transform={`translate(0, ${-stemH})`}>
          {/* Sepal */}
          {[0, 72, 144, 216, 288].map((deg, i) => (
            <ellipse
              key={`sepal-${i}`}
              cx={Math.cos((deg * Math.PI) / 180) * roseSize * 0.35}
              cy={Math.sin((deg * Math.PI) / 180) * roseSize * 0.35 + roseSize * 0.1}
              rx={roseSize * 0.18}
              ry={roseSize * 0.32}
              fill="#2D6B1A"
              transform={`rotate(${deg}, ${Math.cos((deg * Math.PI) / 180) * roseSize * 0.35}, ${Math.sin((deg * Math.PI) / 180) * roseSize * 0.35 + roseSize * 0.1})`}
              opacity={0.8}
            />
          ))}

          {/* Outer petals */}
          {progress > 0.5 && [0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
            const p2 = Math.min((progress - 0.5) / 0.5, 1)
            const rad = (deg * Math.PI) / 180
            return (
              <ellipse
                key={`outer-${i}`}
                cx={Math.cos(rad) * roseSize * 0.7 * p2}
                cy={Math.sin(rad) * roseSize * 0.7 * p2}
                rx={roseSize * 0.32}
                ry={roseSize * 0.48}
                fill={lightColor}
                transform={`rotate(${deg}, ${Math.cos(rad) * roseSize * 0.7 * p2}, ${Math.sin(rad) * roseSize * 0.7 * p2})`}
                opacity={0.85 * p2}
              />
            )
          })}

          {/* Mid petals */}
          {progress > 0.3 && [0, 60, 120, 180, 240, 300].map((deg, i) => {
            const p2 = Math.min((progress - 0.3) / 0.7, 1)
            const rad = (deg * Math.PI) / 180
            return (
              <ellipse
                key={`mid-${i}`}
                cx={Math.cos(rad) * roseSize * 0.45 * p2}
                cy={Math.sin(rad) * roseSize * 0.45 * p2}
                rx={roseSize * 0.26}
                ry={roseSize * 0.4}
                fill={color}
                transform={`rotate(${deg}, ${Math.cos(rad) * roseSize * 0.45 * p2}, ${Math.sin(rad) * roseSize * 0.45 * p2})`}
                opacity={0.9 * p2}
              />
            )
          })}

          {/* Inner petals */}
          {[0, 72, 144, 216, 288].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            return (
              <ellipse
                key={`inner-${i}`}
                cx={Math.cos(rad) * roseSize * 0.2 * progress}
                cy={Math.sin(rad) * roseSize * 0.2 * progress}
                rx={roseSize * 0.18}
                ry={roseSize * 0.28}
                fill={darkColor}
                transform={`rotate(${deg}, ${Math.cos(rad) * roseSize * 0.2 * progress}, ${Math.sin(rad) * roseSize * 0.2 * progress})`}
                opacity={progress}
              />
            )
          })}

          {/* Center */}
          <circle r={roseSize * 0.15 * progress} fill={darkColor} opacity={progress} />
          <circle r={roseSize * 0.07 * progress} fill="#FFD0A0" opacity={progress * 0.8} />
        </g>
      )}
    </g>
  )
}

export function FlowerGardenScene() {
  const nextScene = useAppStore((s) => s.nextScene)
  const markComplete = useAppStore((s) => s.markSceneComplete)
  const [allBloom, setAllBloom] = useState(false)
  const [heartEffects, setHeartEffects] = useState<{ id: number; x: number; y: number }[]>([])
  const heartIdRef = useRef(0)

  const handleAllBloom = () => {
    setAllBloom(true)
    markComplete('flower-garden')
  }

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
        background: 'radial-gradient(ellipse at 50% 100%, #2D0A14 0%, #1A0510 35%, #0A0208 70%, #050108 100%)',
        overflow: 'hidden',
      }}
    >
      <FloatingPetals count={20} />
      <GlowParticles count={25} />

      {/* SVG Garden */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '85%',
          zIndex: 3,
          overflow: 'visible',
        }}
      >
        {/* Ground */}
        <rect x="0" y="90" width="100" height="10" fill="#0D0308" />
        <ellipse cx="50" cy="90" rx="60" ry="4" fill="#150508" />

        {/* Roses */}
        {ROSES.map((rose) => (
          <RoseSVG key={rose.id} rose={rose} allBloom={allBloom} />
        ))}
      </svg>

      {/* Ground fog */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '25%',
        background: 'linear-gradient(to top, #0D0308 0%, rgba(13,3,8,0.6) 40%, transparent 100%)',
        zIndex: 4,
        pointerEvents: 'none',
      }} />

      {/* Top vignette */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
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
            animate={{ opacity: 0, scale: 2, y: -80 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              left: h.x,
              top: h.y,
              zIndex: 15,
              pointerEvents: 'none',
              color: '#E8718A',
              fontSize: '2rem',
              textShadow: '0 0 15px rgba(232,113,138,1)',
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
              onClick={handleAllBloom}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                background: 'rgba(107,27,42,0.5)',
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
