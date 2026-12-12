import { useEffect, lazy, Suspense } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { useAppStore } from './store'
import { PinEntrance } from '@/components/entrance/PinEntrance'
import { LoveLetterScene } from '@/components/scenes/LoveLetterScene'
import { PhotoMemoriesScene } from '@/components/scenes/PhotoMemoriesScene'
import { VideoCompilationScene } from '@/components/scenes/VideoCompilationScene'
import { TimelineScene } from '@/components/scenes/TimelineScene'
import { FinalSurpriseScene } from '@/components/scenes/FinalSurpriseScene'
import { MusicPlayer } from '@/components/music/MusicPlayer'
import { ProgressDots } from '@/components/ui/SceneTransition'
import { supabase } from '@/lib/supabase'

// Lazy-load the Three.js heavy scene
const FlowerGardenScene = lazy(() =>
  import('@/components/scenes/FlowerGardenScene').then((m) => ({ default: m.FlowerGardenScene }))
)

const STORY_SCENES = 6 // excluding entrance

function ProgressIndicator() {
  const currentScene = useAppStore((s) => s.currentScene)
  const isAuthenticated = useAppStore((s) => s.isAuthenticated)

  if (!isAuthenticated || currentScene === 'entrance') return null

  const sceneOrder = ['flower-garden', 'love-letter', 'photo-memories', 'video-compilation', 'timeline', 'final-surprise']
  const currentIdx = sceneOrder.indexOf(currentScene)

  return <ProgressDots total={STORY_SCENES} current={currentIdx} />
}

export function App() {
  const { isAuthenticated, currentScene, sessionToken, clearAuth, setSettings } = useAppStore()

  // Verify session on mount - check token is still valid
  useEffect(() => {
    if (sessionToken === 'local-session-token' || sessionToken === 'demo-session-token') return
    if (!sessionToken) clearAuth()
  }, [])

  // Load ALL settings directly from Supabase when authenticated
  useEffect(() => {
    if (!isAuthenticated) return

    async function loadSettings() {
      try {
        // Load website settings
        const { data: ws } = await supabase.from('website_settings').select('*').single()
        // Load love letter
        const { data: letter } = await supabase.from('love_letters').select('*').single()
        // Load surprise settings
        const { data: surprise } = await supabase.from('surprise_settings').select('*').single()

        setSettings({
          ...(ws || {}),
          ...(letter ? {
            letter_title: letter.title,
            letter_content: letter.content,
            letter_signature: letter.signature,
            secret_message: letter.secret_message,
          } : {}),
          ...(surprise ? {
            final_message: surprise.final_message,
            enable_heart_rain: surprise.enable_heart_rain,
          } : {}),
        })
      } catch {
        // Silently fail — scenes have good defaults
      }
    }

    loadSettings()
  }, [isAuthenticated])

  // Guard: if not authenticated but trying to access story scenes, redirect to entrance
  const isStoryScene = currentScene !== 'entrance'
  if (!isAuthenticated && isStoryScene) {
    // Don't do a hard redirect — the store will show entrance
    // The SceneRenderer will show PinEntrance
  }

  // Determine actual rendered scene
  const displayScene = !isAuthenticated ? 'entrance' : currentScene

  return (
    <>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          overflow: 'hidden',
          background: '#0A0208',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={displayScene}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            style={{ position: 'fixed', inset: 0 }}
          >
            {displayScene === 'entrance' && <PinEntrance />}
            {displayScene === 'flower-garden' && (
            <Suspense fallback={
              <div style={{ background: '#0A0208', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
                <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ fontSize: '2rem', color: '#E8718A' }}>♥</motion.div>
              </div>
            }>
              <FlowerGardenScene />
            </Suspense>
          )}
            {displayScene === 'love-letter' && <LoveLetterScene />}
            {displayScene === 'photo-memories' && <PhotoMemoriesScene />}
            {displayScene === 'video-compilation' && <VideoCompilationScene />}
            {displayScene === 'timeline' && <TimelineScene />}
            {displayScene === 'final-surprise' && <FinalSurpriseScene />}
          </motion.div>
        </AnimatePresence>

        {/* Persistent transition veil */}
        <TransitionVeil />
      </div>

      {/* Persistent music player */}
      <MusicPlayer />

      {/* Progress dots */}
      <ProgressIndicator />

      {/* Toast notifications */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#1A0510',
            color: '#FDF6EC',
            border: '1px solid rgba(232,113,138,0.3)',
            fontFamily: 'Lora, serif',
            fontSize: '0.9rem',
          },
        }}
      />
    </>
  )
}

function TransitionVeil() {
  const isTransitioning = useAppStore((s) => s.isTransitioning)

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          key="veil"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 500,
            background: 'radial-gradient(ellipse at center, #2D0A14 0%, #0A0208 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
            style={{ fontSize: '2rem', color: '#E8718A' }}
          >
            ♥
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
