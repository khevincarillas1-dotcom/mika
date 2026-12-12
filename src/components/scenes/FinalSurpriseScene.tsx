import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/app/store'
import { supabase } from '@/lib/supabase'

const DEFAULT_FINAL_MESSAGE = `Through every season, every moment, and every lifetime,\nI would still choose you.\n\nHappy Monthsary, my love.\n\nForever yours.`

function HeartsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const hearts: Array<{
      x: number; y: number; size: number; speed: number
      drift: number; opacity: number; color: string
    }> = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: canvas.height + 20,
      size: 8 + Math.random() * 20,
      speed: 1 + Math.random() * 2,
      drift: (Math.random() - 0.5) * 1,
      opacity: 0.6 + Math.random() * 0.4,
      color: ['#E8718A', '#F5C2CB', '#D4AF7A', '#C41E3A'][Math.floor(Math.random() * 4)],
    }))

    function drawHeart(x: number, y: number, size: number) {
      ctx!.beginPath()
      ctx!.moveTo(x, y + size * 0.3)
      ctx!.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + size * 0.3)
      ctx!.bezierCurveTo(x - size / 2, y + size * 0.6, x, y + size * 0.9, x, y + size)
      ctx!.bezierCurveTo(x, y + size * 0.9, x + size / 2, y + size * 0.6, x + size / 2, y + size * 0.3)
      ctx!.bezierCurveTo(x + size / 2, y, x, y, x, y + size * 0.3)
      ctx!.fill()
    }

    let raf: number

    const animate = () => {
      ctx!.clearRect(0, 0, canvas.width, canvas.height)
      hearts.forEach((h) => {
        h.y -= h.speed
        h.x += h.drift
        if (h.y < -30) {
          h.y = canvas.height + 20
          h.x = Math.random() * canvas.width
        }
        ctx!.save()
        ctx!.globalAlpha = h.opacity
        ctx!.fillStyle = h.color
        ctx!.translate(h.x, h.y)
        drawHeart(-h.size / 2, -h.size / 2, h.size)
        ctx!.restore()
      })
      raf = requestAnimationFrame(animate)
    }

    animate()
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}
    />
  )
}

const ROSE_POSITIONS = [
  [200, 280, 80, 20, 35, 30],
  [720, 285, 100, 22, 45, 38],
  [1240, 282, 75, 18, 32, 28],
  [450, 288, 60, 15, 28, 24],
  [980, 286, 65, 17, 30, 26],
]

export function FinalSurpriseScene() {
  const restartJourney = useAppStore((s) => s.restartJourney)
  const [finalMessage, setFinalMessage] = useState(DEFAULT_FINAL_MESSAGE)
  const [signature, setSignature] = useState('Your Love')
  const [phase, setPhase] = useState<'dark' | 'reveal' | 'message'>('dark')

  useEffect(() => {
    supabase.from('surprise_settings').select('final_message').single()
      .then(({ data }) => { if (data?.final_message) setFinalMessage(data.final_message) })
    supabase.from('website_settings').select('my_name').single()
      .then(({ data }) => { if (data?.my_name) setSignature(data.my_name) })
  }, [])

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('reveal'), 1200)
    const t2 = setTimeout(() => setPhase('message'), 2800)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  return (
    <div
      className="scene-container"
      style={{
        background: phase === 'dark'
          ? '#000000'
          : 'radial-gradient(ellipse at 50% 70%, #0D0820 0%, #050108 60%, #000000 100%)',
        transition: 'background 2s ease',
        overflowY: 'auto',
      }}
    >
      {/* Stars */}
      <AnimatePresence>
        {phase !== 'dark' && (
          <motion.div
            key="stars"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2 }}
            style={{ position: 'absolute', inset: 0, zIndex: 1 }}
          >
            {Array.from({ length: 80 }).map((_, i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 3 }}
                style={{
                  position: 'absolute',
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 60}%`,
                  width: Math.random() > 0.8 ? 3 : 2,
                  height: Math.random() > 0.8 ? 3 : 2,
                  borderRadius: '50%',
                  background: Math.random() > 0.5 ? '#FDF6EC' : '#D4AF7A',
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hearts rain */}
      {phase === 'message' && <HeartsCanvas />}

      {/* Garden silhouette */}
      {phase !== 'dark' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ duration: 2 }}
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 2, pointerEvents: 'none' }}
        >
          <svg viewBox="0 0 1440 300" preserveAspectRatio="none" height="300" width="100%">
            <g fill="#0D0308">
              {ROSE_POSITIONS.map(([cx, cy, rx, ry, rx3, ry2], i) => (
                <g key={i}>
                  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
                  <rect x={cx - 5} y={ry2} width={10} height={cy - ry2} />
                  <ellipse cx={cx} cy={ry2} rx={rx3} ry={ry2 * 0.3} />
                </g>
              ))}
            </g>
          </svg>
        </motion.div>
      )}

      {/* Main content */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100%',
          padding: '60px 24px',
          gap: '32px',
        }}
      >
        <AnimatePresence mode="wait">
          {phase === 'message' ? (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '32px',
                maxWidth: '560px',
                textAlign: 'center',
              }}
            >
              {/* Large heart */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, type: 'spring', bounce: 0.4 }}
              >
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  style={{
                    fontSize: 'clamp(4rem, 15vw, 7rem)',
                    textShadow: '0 0 30px rgba(232,113,138,0.9), 0 0 60px rgba(232,113,138,0.5)',
                    lineHeight: 1,
                  }}
                >
                  ♥
                </motion.div>
              </motion.div>

              {/* Final message */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 1 }}
              >
                <p
                  className="font-handwritten"
                  style={{
                    color: '#FDF6EC',
                    fontSize: 'clamp(1.1rem, 3.5vw, 1.5rem)',
                    lineHeight: 1.9,
                    whiteSpace: 'pre-line',
                    textShadow: '0 2px 20px rgba(0,0,0,0.5)',
                  }}
                >
                  {finalMessage}
                </p>
              </motion.div>

              {/* Signature */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2, duration: 0.8 }}
                style={{ borderTop: '1px solid rgba(212,175,122,0.3)', paddingTop: '24px', width: '100%' }}
              >
                <p
                  className="font-handwritten"
                  style={{
                    color: '#D4AF7A',
                    fontSize: 'clamp(1.4rem, 4vw, 2rem)',
                    textShadow: '0 0 20px rgba(212,175,122,0.5)',
                  }}
                >
                  — {signature}
                </p>
              </motion.div>

              {/* Decorative */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                style={{ display: 'flex', gap: '8px', fontSize: '1.2rem' }}
              >
                {['✦', '♥', '✦', '♥', '✦'].map((s, i) => (
                  <motion.span
                    key={i}
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    style={{ color: i % 2 === 0 ? '#D4AF7A' : '#E8718A' }}
                  >
                    {s}
                  </motion.span>
                ))}
              </motion.div>

              {/* Restart button */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2, duration: 0.8 }}
                onClick={restartJourney}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  background: 'linear-gradient(135deg, #6B1B2A 0%, #9B2D3E 50%, #6B1B2A 100%)',
                  border: '1px solid rgba(232,113,138,0.5)',
                  borderRadius: '30px',
                  padding: '16px 40px',
                  color: '#FDF6EC',
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  letterSpacing: '0.08em',
                  boxShadow: '0 0 30px rgba(232,113,138,0.3)',
                }}
              >
                ✦ Experience Our Story Again
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}
            >
              <motion.div
                animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{ fontSize: '3rem', color: '#E8718A' }}
              >
                ♥
              </motion.div>
              {phase === 'reveal' && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.7 }}
                  style={{ color: '#D4AF7A', fontFamily: 'Dancing Script, cursive', fontSize: '1.1rem' }}
                >
                  One last surprise...
                </motion.p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
