import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/app/store'

interface SceneTransitionProps {
  children: React.ReactNode
  sceneKey: string
}

export function SceneTransition({ children, sceneKey }: SceneTransitionProps) {
  const isTransitioning = useAppStore((s) => s.isTransitioning)

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={sceneKey}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
        style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh' }}
      >
        {children}
      </motion.div>

      {/* Transitioning overlay */}
      {isTransitioning && (
        <motion.div
          key="transition-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'radial-gradient(ellipse at center, #2D0A14 0%, #0A0208 100%)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            style={{
              width: 40,
              height: 40,
              border: '2px solid rgba(232,113,138,0.2)',
              borderTopColor: '#E8718A',
              borderRadius: '50%',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface ContinueButtonProps {
  label?: string
  onClick: () => void
  disabled?: boolean
  className?: string
}

export function ContinueButton({
  label = 'Continue Our Story',
  onClick,
  disabled = false,
  className = '',
}: ContinueButtonProps) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? {} : { scale: 1.05, y: -2 }}
      whileTap={disabled ? {} : { scale: 0.97 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: disabled ? 0.4 : 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className={`relative px-8 py-4 rounded-full font-serif-elegant text-lg cursor-pointer select-none ${className}`}
      style={{
        background: disabled
          ? 'rgba(107,27,42,0.3)'
          : 'linear-gradient(135deg, #6B1B2A 0%, #9B2D3E 50%, #6B1B2A 100%)',
        border: '1px solid rgba(232,113,138,0.5)',
        color: '#FDF6EC',
        boxShadow: disabled ? 'none' : '0 0 30px rgba(232,113,138,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        letterSpacing: '0.08em',
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      <span className="relative z-10">{label}</span>
      {!disabled && (
        <motion.span
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            background: 'linear-gradient(135deg, transparent 30%, rgba(232,113,138,0.15) 50%, transparent 70%)',
          }}
        />
      )}
    </motion.button>
  )
}

export function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: '8px',
        zIndex: 50,
        // Keep away from right-side music player
        paddingRight: '180px',
        paddingLeft: '0px',
      }}
    >
      {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            scale: i === current ? 1.3 : 1,
            opacity: i === current ? 1 : i < current ? 0.6 : 0.3,
          }}
          style={{
            width: i === current ? 20 : 8,
            height: 8,
            borderRadius: 4,
            background: i <= current ? '#E8718A' : 'rgba(232,113,138,0.3)',
          }}
          transition={{ duration: 0.3 }}
        />
      ))}
    </div>
  )
}
