import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'
import { supabase } from '@/lib/supabase'

const DEFAULT_LETTER = `To my favorite person,

Every single day, I find myself grateful for the moment you walked into my life. You are the warmth in my mornings and the peace in my nights.

Thank you for your laughter that fills every room, for your kindness that never asks for anything in return, and for loving me in ways I never thought I deserved.

This isn't just another month — it's another chapter of a story I never want to end. You are my favorite adventure, my safest place, and my greatest love.

Thank you for being part of my life.

Happy Monthsary, my love.

I will always choose you.`

const DEFAULT_SECRET = `P.S. — I love you more than you'll ever know. Every day with you is a gift I don't take for granted. ♥`

function useTypewriter(text: string, speed = 25, active = false) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!active) return
    setDisplayed('')
    setDone(false)
    let i = 0

    function type() {
      i++
      setDisplayed(text.slice(0, i))
      if (i < text.length) {
        const delay = text[i - 1] === '\n' ? speed * 6 : text[i - 1] === ',' ? speed * 4 : speed
        timeoutRef.current = setTimeout(type, delay)
      } else {
        setDone(true)
      }
    }

    timeoutRef.current = setTimeout(type, 400)

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [text, speed, active])

  return { displayed, done }
}

export function LoveLetterScene() {
  const nextScene = useAppStore((s) => s.nextScene)
  const markComplete = useAppStore((s) => s.markSceneComplete)

  const [letterContent, setLetterContent] = useState(DEFAULT_LETTER)
  const [secretMessage, setSecretMessage] = useState(DEFAULT_SECRET)
  const [signature, setSignature] = useState('Forever yours')

  // Load letter directly from Supabase
  useEffect(() => {
    supabase.from('love_letters').select('*').single()
      .then(({ data }) => {
        if (data) {
          if (data.content) setLetterContent(data.content)
          if (data.secret_message) setSecretMessage(data.secret_message)
          if (data.signature) setSignature(data.signature)
        }
      })
  }, [])

  const [phase, setPhase] = useState<'envelope' | 'opening' | 'reading' | 'done'>('envelope')
  const [showSecret, setShowSecret] = useState(false)
  const [replay, setReplay] = useState(0)

  const { displayed, done: typingDone } = useTypewriter(
    letterContent,
    22,
    phase === 'reading'
  )

  const handleOpenLetter = () => {
    setPhase('opening')
    setTimeout(() => setPhase('reading'), 1800)
  }

  const handleReplay = () => {
    setPhase('envelope')
    setShowSecret(false)
    setReplay((r) => r + 1)
    setTimeout(() => handleOpenLetter(), 600)
  }

  useEffect(() => {
    if (typingDone) {
      markComplete('love-letter')
      setPhase('done')
    }
  }, [typingDone, markComplete])

  // Letter text split into lines for rendering  
  void displayed.split('\n') // used below via `displayed` directly

  return (
    <div
      className="scene-container"
      style={{
        background: 'radial-gradient(ellipse at 50% 50%, #1A0510 0%, #0A0208 70%, #050108 100%)',
        overflowY: 'auto',
      }}
    >
      <FloatingPetals count={18} />
      <GlowParticles count={15} />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: phase === 'envelope' ? 'center' : 'flex-start',
          minHeight: '100%',
          padding: '40px 16px 80px',
          gap: '24px',
        }}
      >
        {/* Scene label */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ delay: 0.3 }}
          style={{
            fontSize: '0.7rem',
            letterSpacing: '0.3em',
            color: '#D4AF7A',
            textTransform: 'uppercase',
            fontFamily: 'Lora, serif',
          }}
        >
          Scene II — The Letter
        </motion.div>

        {/* Envelope phase */}
        <AnimatePresence mode="wait">
          {phase === 'envelope' && (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1, y: -50 }}
              transition={{ duration: 0.8 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '32px',
              }}
            >
              <motion.p
                className="font-serif-elegant"
                style={{
                  fontSize: 'clamp(1.1rem, 3.5vw, 1.6rem)',
                  color: '#FDF6EC',
                  textAlign: 'center',
                  opacity: 0.9,
                }}
              >
                You have a letter waiting for you.
              </motion.p>

              {/* Envelope SVG */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                style={{ cursor: 'pointer' }}
                onClick={handleOpenLetter}
              >
                <EnvelopeSVG />
              </motion.div>

              <motion.button
                onClick={handleOpenLetter}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  background: 'linear-gradient(135deg, #6B1B2A 0%, #9B2D3E 100%)',
                  border: '1px solid rgba(232,113,138,0.5)',
                  borderRadius: '30px',
                  padding: '14px 36px',
                  color: '#FDF6EC',
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  letterSpacing: '0.08em',
                  boxShadow: '0 0 30px rgba(232,113,138,0.3)',
                }}
              >
                Open My Letter
              </motion.button>
            </motion.div>
          )}

          {/* Opening animation */}
          {phase === 'opening' && (
            <motion.div
              key="opening"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '24px',
              }}
            >
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.05, 0.95, 1.1, 0.9], y: [0, -10, 5, -20, 50] }}
                transition={{ duration: 1.5, ease: 'easeInOut' }}
              >
                <EnvelopeSVG open />
              </motion.div>
              <motion.p
                className="font-handwritten"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ color: '#D4AF7A', fontSize: '1.2rem' }}
              >
                Opening...
              </motion.p>
            </motion.div>
          )}

          {/* Letter reading */}
          {(phase === 'reading' || phase === 'done') && (
            <motion.div
              key={`letter-${replay}`}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              style={{
                width: '100%',
                maxWidth: '640px',
                margin: '0 auto',
              }}
            >
              {/* Letter paper */}
              <div
                className="letter-paper"
                style={{
                  borderRadius: '4px',
                  padding: 'clamp(24px, 5vw, 48px)',
                  position: 'relative',
                  minHeight: '300px',
                }}
              >
                {/* Decorative top */}
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <span style={{ color: '#D4AF7A', fontSize: '1.2rem' }}>✦ ✦ ✦</span>
                </div>

                {/* Letter text */}
                <div
                  className="font-handwritten"
                  style={{
                    color: '#2D1810',
                    fontSize: 'clamp(1rem, 2.5vw, 1.15rem)',
                    lineHeight: 1.9,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {displayed}
                  {phase === 'reading' && !typingDone && (
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity }}
                    >
                      |
                    </motion.span>
                  )}
                </div>

                {/* Signature */}
                {phase === 'done' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    style={{ marginTop: '32px', textAlign: 'right' }}
                  >
                    <p
                      className="font-handwritten"
                      style={{
                        color: '#6B1B2A',
                        fontSize: 'clamp(1.3rem, 3vw, 1.7rem)',
                      }}
                    >
                      {signature}
                    </p>
                  </motion.div>
                )}

                {/* Secret heart */}
                {phase === 'done' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.5 }}
                    style={{ textAlign: 'center', marginTop: '24px' }}
                  >
                    <motion.button
                      onClick={() => setShowSecret(true)}
                      whileHover={{ scale: 1.2 }}
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '1.8rem',
                        cursor: 'pointer',
                        filter: showSecret ? 'none' : 'grayscale(0.3)',
                        textShadow: '0 0 8px rgba(232,113,138,0.5)',
                      }}
                      title="A secret for you..."
                    >
                      ♥
                    </motion.button>
                  </motion.div>
                )}
              </div>

              {/* Secret message */}
              <AnimatePresence>
                {showSecret && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.5 }}
                    style={{
                      marginTop: '16px',
                      background: 'rgba(107,27,42,0.3)',
                      border: '1px solid rgba(232,113,138,0.4)',
                      borderRadius: '8px',
                      padding: '20px 24px',
                      backdropFilter: 'blur(8px)',
                    }}
                  >
                    <p
                      className="font-handwritten"
                      style={{
                        color: '#F5C2CB',
                        fontSize: '1.05rem',
                        lineHeight: 1.8,
                        textAlign: 'center',
                      }}
                    >
                      {secretMessage}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Controls */}
              {phase === 'done' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '16px',
                    marginTop: '32px',
                  }}
                >
                  <ContinueButton label="Continue to Our Memories" onClick={() => nextScene()} />
                  <button
                    onClick={handleReplay}
                    style={{
                      background: 'none',
                      border: '1px solid rgba(212,175,122,0.4)',
                      borderRadius: '20px',
                      padding: '8px 20px',
                      color: '#D4AF7A',
                      fontFamily: 'Lora, serif',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      letterSpacing: '0.06em',
                    }}
                  >
                    ↺ Read again
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function EnvelopeSVG({ open = false }: { open?: boolean }) {
  return (
    <svg
      width="240"
      height="168"
      viewBox="0 0 240 168"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Envelope body */}
      <rect x="2" y="2" width="236" height="164" rx="8" fill="#FDF6EC" stroke="#D4AF7A" strokeWidth="2" />

      {/* Envelope flap */}
      {!open ? (
        <path
          d="M2 10 L120 100 L238 10"
          fill="#F5ECD7"
          stroke="#D4AF7A"
          strokeWidth="1.5"
        />
      ) : (
        <motion.path
          d="M2 10 L120 -40 L238 10"
          fill="#F5ECD7"
          stroke="#D4AF7A"
          strokeWidth="1.5"
          initial={{ d: 'M2 10 L120 100 L238 10' }}
          animate={{ d: 'M2 10 L120 -40 L238 10' }}
          transition={{ duration: 0.8 }}
        />
      )}

      {/* Bottom fold lines */}
      <path d="M2 166 L80 90" stroke="#E8E0D0" strokeWidth="1" />
      <path d="M238 166 L160 90" stroke="#E8E0D0" strokeWidth="1" />

      {/* Wax seal */}
      {!open && (
        <g>
          <circle cx="120" cy="100" r="22" fill="#9B1030" />
          <circle cx="120" cy="100" r="18" fill="#C41E3A" stroke="#6B1B2A" strokeWidth="1" />
          {/* Heart in seal */}
          <path
            d="M120 108 C120 108 108 100 108 93 C108 89 111 86 115 87 C117 87 119 89 120 91 C121 89 123 87 125 87 C129 86 132 89 132 93 C132 100 120 108 120 108Z"
            fill="#FDF6EC"
          />
        </g>
      )}

      {/* Decorative corner details */}
      <circle cx="20" cy="148" r="3" fill="#D4AF7A" opacity="0.5" />
      <circle cx="220" cy="148" r="3" fill="#D4AF7A" opacity="0.5" />
    </svg>
  )
}
