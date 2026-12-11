import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { useAppStore } from '@/app/store'
import { authApi } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import bcrypt from 'bcryptjs'

const PIN_LENGTH = 4
const KEYPAD = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', '⌫'],
]

export function PinEntrance() {
  const [pin, setPin] = useState<string[]>([])
  const [status, setStatus] = useState<'idle' | 'checking' | 'success' | 'error'>('idle')
  const [shake, setShake] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const setAuthenticated = useAppStore((s) => s.setAuthenticated)
  const nextScene = useAppStore((s) => s.nextScene)

  const handleKey = useCallback(
    async (key: string) => {
      if (status === 'checking' || status === 'success') return

      if (key === '⌫') {
        setPin((p) => p.slice(0, -1))
        setStatus('idle')
        setErrorMsg('')
        return
      }

      if (!/^\d$/.test(key) || pin.length >= PIN_LENGTH) return

      const newPin = [...pin, key]
      setPin(newPin)

      if (newPin.length === PIN_LENGTH) {
        setStatus('checking')
        try {
          const result = await authApi.verifyPin(newPin.join(''))
          if (result.success && result.token) {
            setStatus('success')
            setAuthenticated(result.token)
            setTimeout(() => nextScene(), 1800)
          } else {
            setStatus('error')
            setErrorMsg(result.error || 'Incorrect PIN. Try again.')
            setShake(true)
            setTimeout(() => {
              setShake(false)
              setStatus('idle')
              setPin([])
              setErrorMsg('')
            }, 1200)
          }
        } catch (err) {
          // API not available — verify against env variable PIN hash
          try {
            const enteredPin = newPin.join('')
            const pinHash = import.meta.env.VITE_PIN_HASH

            if (pinHash) {
              const isValid = await bcrypt.compare(enteredPin, pinHash)
              if (isValid) {
                setStatus('success')
                setAuthenticated('local-session-token')
                setTimeout(() => nextScene(), 1800)
                return
              }
            }

            // Try Supabase as fallback
            const { data, error } = await supabase
              .from('pin_settings')
              .select('pin_hash')
              .single()

            if (!error && data) {
              const isValid = await bcrypt.compare(enteredPin, data.pin_hash)
              if (isValid) {
                setStatus('success')
                setAuthenticated('local-session-token')
                setTimeout(() => nextScene(), 1800)
                return
              }
            }

            setStatus('error')
            setErrorMsg('Incorrect PIN. Try again.')
            setShake(true)
            setTimeout(() => {
              setShake(false)
              setStatus('idle')
              setPin([])
              setErrorMsg('')
            }, 1200)
          } catch {
            setStatus('error')
            setErrorMsg('Incorrect PIN. Try again.')
            setShake(true)
            setTimeout(() => {
              setShake(false)
              setStatus('idle')
              setPin([])
              setErrorMsg('')
            }, 1200)
          }
        }
      }
    },
    [pin, status, setAuthenticated, nextScene]
  )

  // Keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleKey(e.key)
      else if (e.key === 'Backspace') handleKey('⌫')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleKey])

  return (
    <div
      className="scene-container"
      style={{
        background: 'radial-gradient(ellipse at 50% 60%, #2D0A14 0%, #1A0510 40%, #0A0208 100%)',
      }}
    >
      {/* Background layers */}
      <FloatingPetals count={25} />
      <GlowParticles count={30} />

      {/* Rose garden silhouette */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '45%',
          background: 'linear-gradient(to top, #0D0308 0%, rgba(13,3,8,0.8) 50%, transparent 100%)',
          zIndex: 2,
        }}
      />

      {/* SVG garden silhouettes */}
      <svg
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 2, opacity: 0.4 }}
        viewBox="0 0 1440 300"
        preserveAspectRatio="none"
        height="300"
        width="100%"
      >
        {/* Rose stems and shapes */}
        <g fill="#2D0A14">
          <ellipse cx="200" cy="280" rx="80" ry="20" />
          <rect x="195" y="180" width="10" height="100" />
          <ellipse cx="200" cy="175" rx="35" ry="30" />
          <ellipse cx="720" cy="285" rx="100" ry="22" />
          <rect x="715" y="160" width="10" height="125" />
          <ellipse cx="720" cy="155" rx="45" ry="38" />
          <ellipse cx="1240" cy="282" rx="75" ry="18" />
          <rect x="1235" y="190" width="10" height="92" />
          <ellipse cx="1240" cy="185" rx="32" ry="28" />
          <ellipse cx="450" cy="288" rx="60" ry="15" />
          <rect x="446" y="210" width="8" height="78" />
          <ellipse cx="450" cy="206" rx="28" ry="24" />
          <ellipse cx="980" cy="286" rx="65" ry="17" />
          <rect x="976" y="200" width="8" height="86" />
          <ellipse cx="980" cy="196" rx="30" ry="26" />
        </g>
      </svg>

      {/* Main content */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          padding: '24px',
          gap: '32px',
        }}
      >
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ textAlign: 'center' }}
        >
          <motion.div
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 3, repeat: Infinity }}
            style={{
              fontSize: '0.75rem',
              letterSpacing: '0.3em',
              color: '#D4AF7A',
              fontFamily: 'Lora, serif',
              textTransform: 'uppercase',
              marginBottom: '12px',
            }}
          >
            ✦ Welcome ✦
          </motion.div>
          <h1
            className="font-serif-display glow-gold"
            style={{
              fontSize: 'clamp(2rem, 7vw, 3.5rem)',
              color: '#FDF6EC',
              lineHeight: 1.1,
              marginBottom: '8px',
            }}
          >
            Our Little Universe
          </h1>
          <p
            className="font-handwritten"
            style={{
              fontSize: 'clamp(1rem, 3.5vw, 1.4rem)',
              color: '#E8718A',
              opacity: 0.9,
            }}
          >
            A little surprise, just for you.
          </p>
        </motion.div>

        {/* PIN indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          style={{ display: 'flex', gap: '16px', alignItems: 'center' }}
        >
          <motion.div
            animate={shake ? { x: [-8, 8, -6, 6, -4, 4, 0] } : {}}
            transition={{ duration: 0.5 }}
            style={{ display: 'flex', gap: '16px' }}
          >
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  scale: pin.length === i + 1 ? [1, 1.3, 1] : 1,
                  boxShadow:
                    i < pin.length
                      ? '0 0 16px rgba(232,113,138,0.9)'
                      : 'none',
                  background:
                    status === 'success' && i < pin.length
                      ? '#D4AF7A'
                      : i < pin.length
                      ? '#E8718A'
                      : 'transparent',
                }}
                transition={{ duration: 0.2 }}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  border: `2px solid ${
                    status === 'success'
                      ? '#D4AF7A'
                      : status === 'error'
                      ? '#ff6b6b'
                      : '#E8718A'
                  }`,
                }}
              />
            ))}
          </motion.div>
        </motion.div>

        {/* Status message */}
        <AnimatePresence>
          {(status === 'error' || status === 'checking') && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{
                color: status === 'error' ? '#ff9090' : '#D4AF7A',
                fontFamily: 'Lora, serif',
                fontSize: '0.9rem',
                marginTop: '-16px',
              }}
            >
              {status === 'checking' ? 'Checking...' : errorMsg}
            </motion.p>
          )}
          {status === 'success' && (
            <motion.p
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{
                color: '#D4AF7A',
                fontFamily: 'Dancing Script, cursive',
                fontSize: '1.3rem',
                marginTop: '-16px',
              }}
            >
              ✦ Welcome, my love ✦
            </motion.p>
          )}
        </AnimatePresence>

        {/* Keypad */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            alignItems: 'center',
          }}
        >
          {KEYPAD.map((row, ri) => (
            <div key={ri} style={{ display: 'flex', gap: '12px' }}>
              {row.map((key, ki) => (
                <KeypadButton
                  key={ki}
                  value={key}
                  onPress={handleKey}
                  disabled={status === 'checking' || status === 'success' || (!key && key !== '0')}
                />
              ))}
            </div>
          ))}
        </motion.div>

        {/* Hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ delay: 1.5 }}
          style={{
            color: '#FDF6EC',
            fontSize: '0.75rem',
            fontFamily: 'Lora, serif',
            letterSpacing: '0.1em',
            textAlign: 'center',
          }}
        >
          Enter your secret PIN to begin
        </motion.p>
      </div>

      {/* Success overlay */}
      <AnimatePresence>
        {status === 'success' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                  x: Math.cos((i / 12) * Math.PI * 2) * 120,
                  y: Math.sin((i / 12) * Math.PI * 2) * 120,
                }}
                transition={{ duration: 1.5, delay: i * 0.08 }}
                style={{ position: 'absolute', fontSize: '1.5rem' }}
              >
                ♥
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function KeypadButton({
  value,
  onPress,
  disabled,
}: {
  value: string
  onPress: (key: string) => void
  disabled: boolean
}) {
  if (!value && value !== '0') {
    return <div style={{ width: 72, height: 72 }} />
  }

  return (
    <motion.button
      whileTap={disabled ? {} : { scale: 0.9 }}
      onClick={() => !disabled && onPress(value)}
      disabled={disabled}
      className="keypad-btn"
      aria-label={value === '⌫' ? 'Backspace' : `Digit ${value}`}
      style={{ opacity: disabled ? 0.4 : 1 }}
    >
      {value === '⌫' ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z" />
          <line x1="18" y1="9" x2="12" y2="15" />
          <line x1="12" y1="9" x2="18" y2="15" />
        </svg>
      ) : (
        value
      )}
    </motion.button>
  )
}
