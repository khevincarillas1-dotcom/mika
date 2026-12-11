import { Suspense, useState, useRef, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import { Rose3D } from '@/components/flowers/Rose3D'
import { Fireflies } from '@/components/flowers/Fireflies'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'

const ROSE_CONFIGS = [
  { position: [-5, -1, -2] as [number,number,number], scale: 1.4, color: '#C41E3A', delay: 0 },
  { position: [-3, -1, 0] as [number,number,number], scale: 1.1, color: '#E8718A', delay: 0.4 },
  { position: [-1.5, -1, 1] as [number,number,number], scale: 1.6, color: '#9B1030', delay: 0.8 },
  { position: [0, -1, 2] as [number,number,number], scale: 1.3, color: '#D4538A', delay: 1.2 },
  { position: [1.5, -1, 1] as [number,number,number], scale: 1.5, color: '#C41E3A', delay: 0.6 },
  { position: [3, -1, 0] as [number,number,number], scale: 1.2, color: '#E8718A', delay: 1.0 },
  { position: [5, -1, -2] as [number,number,number], scale: 1.4, color: '#8B0000', delay: 0.3 },
  { position: [-4, -1, 2] as [number,number,number], scale: 0.9, color: '#F5C2CB', delay: 1.5 },
  { position: [4, -1, 2] as [number,number,number], scale: 0.9, color: '#F5C2CB', delay: 1.8 },
]

function GardenScene({ allBloom }: { allBloom: boolean }) {
  const [, setBloomCount] = useState(0)

  const handleBloom = useCallback(() => {
    setBloomCount((c) => c + 1)
  }, [])

  return (
    <>
      <ambientLight intensity={0.3} color="#FFE4E1" />
      <directionalLight position={[5, 8, 5]} intensity={1.2} color="#FFD0A0" castShadow />
      <pointLight position={[0, 3, 2]} intensity={0.8} color="#E8718A" />
      <pointLight position={[-4, 2, 0]} intensity={0.5} color="#6B1B2A" />
      <pointLight position={[4, 2, 0]} intensity={0.5} color="#6B1B2A" />

      {/* Atmospheric fog effect via color gradient */}
      <mesh position={[0, 0, -15]} scale={[50, 20, 1]}>
        <planeGeometry />
        <meshBasicMaterial color="#1A0510" transparent opacity={0.3} />
      </mesh>

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.05, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#0D0308" roughness={1} />
      </mesh>

      {/* Roses */}
      {ROSE_CONFIGS.map((cfg, i) => (
        <Rose3D
          key={i}
          position={cfg.position}
          scale={cfg.scale}
          color={allBloom ? '#E8718A' : cfg.color}
          bloomDelay={allBloom ? i * 0.15 : cfg.delay}
          onBloom={handleBloom}
        />
      ))}

      <Fireflies count={25} />
    </>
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

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const id = heartIdRef.current++
    setHeartEffects((prev) => [...prev, { id, x: e.clientX, y: e.clientY }])
    setTimeout(() => {
      setHeartEffects((prev) => prev.filter((h) => h.id !== id))
    }, 1500)
  }

  const handleContinue = () => {
    markComplete('flower-garden')
    nextScene()
  }

  return (
    <div
      className="scene-container"
      style={{
        background: 'radial-gradient(ellipse at 50% 100%, #1A0510 0%, #0A0208 60%, #050108 100%)',
      }}
    >
      <FloatingPetals count={15} />
      <GlowParticles count={20} />

      {/* Three.js Canvas */}
      <div
        style={{ position: 'absolute', inset: 0, zIndex: 3 }}
        onClick={handleCanvasClick}
      >
        <Canvas
          camera={{ position: [0, 1.5, 7], fov: 60 }}
          shadows
          gl={{ antialias: true, alpha: true }}
        >
          <Suspense fallback={null}>
            <GardenScene allBloom={allBloom} />
          </Suspense>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 4}
            autoRotate
            autoRotateSpeed={0.3}
          />
        </Canvas>
      </div>

      {/* Heart click effects */}
      <AnimatePresence>
        {heartEffects.map((h) => (
          <motion.div
            key={h.id}
            initial={{ opacity: 1, scale: 0.5, y: 0, x: '-50%' }}
            animate={{ opacity: 0, scale: 1.5, y: -60 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              left: h.x,
              top: h.y,
              zIndex: 15,
              pointerEvents: 'none',
              color: '#E8718A',
              fontSize: '1.8rem',
              textShadow: '0 0 10px rgba(232,113,138,0.8)',
            }}
          >
            ♥
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Top fade */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '30%',
          background: 'linear-gradient(to bottom, rgba(5,1,8,0.8) 0%, transparent 100%)',
          zIndex: 4,
          pointerEvents: 'none',
        }}
      />

      {/* Content overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '40px 24px 60px',
          pointerEvents: 'none',
        }}
      >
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
            style={{
              fontSize: '0.7rem',
              letterSpacing: '0.3em',
              color: '#D4AF7A',
              textTransform: 'uppercase',
              fontFamily: 'Lora, serif',
              marginBottom: '8px',
            }}
          >
            Scene I — The Garden
          </motion.div>
          <h2
            className="font-serif-display"
            style={{
              fontSize: 'clamp(1.5rem, 5vw, 2.8rem)',
              color: '#FDF6EC',
              textShadow: '0 2px 20px rgba(0,0,0,0.8)',
            }}
          >
            Every flower reminds me of you.
          </h2>
        </motion.div>

        {/* Bottom controls */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '16px',
            pointerEvents: 'auto',
          }}
        >
          {/* Bloom all button */}
          {!allBloom && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              onClick={handleAllBloom}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                background: 'rgba(107,27,42,0.4)',
                border: '1px solid rgba(232,113,138,0.5)',
                borderRadius: '24px',
                padding: '10px 24px',
                color: '#F5C2CB',
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '1rem',
                cursor: 'pointer',
                backdropFilter: 'blur(8px)',
                letterSpacing: '0.08em',
              }}
            >
              ✦ Bloom All Flowers
            </motion.button>
          )}

          <ContinueButton
            label="Continue Our Story"
            onClick={handleContinue}
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 3 }}
            style={{
              color: '#FDF6EC',
              fontSize: '0.75rem',
              fontFamily: 'Lora, serif',
              letterSpacing: '0.08em',
            }}
          >
            Click anywhere to leave a heart
          </motion.p>
        </div>
      </div>
    </div>
  )
}
