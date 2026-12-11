import { Suspense, useState, useRef, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { Rose3D } from '@/components/flowers/Rose3D'
import { Fireflies } from '@/components/flowers/Fireflies'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { GlowParticles } from '@/components/ui/GlowParticles'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'

const ROSE_CONFIGS = [
  // Back row
  { position: [-5.5, -1, -3] as [number,number,number], scale: 1.3, color: '#8B0000', delay: 0.2 },
  { position: [-3, -1, -3] as [number,number,number], scale: 1.5, color: '#C41E3A', delay: 0.6 },
  { position: [0, -1, -3.5] as [number,number,number], scale: 1.6, color: '#9B1030', delay: 1.0 },
  { position: [3, -1, -3] as [number,number,number], scale: 1.4, color: '#C41E3A', delay: 0.8 },
  { position: [5.5, -1, -3] as [number,number,number], scale: 1.3, color: '#8B0000', delay: 0.4 },
  // Mid row
  { position: [-4, -1, -1] as [number,number,number], scale: 1.2, color: '#E8718A', delay: 1.2 },
  { position: [-1.5, -1, -0.5] as [number,number,number], scale: 1.4, color: '#D4538A', delay: 1.5 },
  { position: [1.5, -1, -0.5] as [number,number,number], scale: 1.4, color: '#E8718A', delay: 1.3 },
  { position: [4, -1, -1] as [number,number,number], scale: 1.2, color: '#D4538A', delay: 1.6 },
  // Front row
  { position: [-6, -1, 1] as [number,number,number], scale: 1.0, color: '#F5C2CB', delay: 1.8 },
  { position: [-2.5, -1, 1.5] as [number,number,number], scale: 1.1, color: '#E8718A', delay: 2.0 },
  { position: [0, -1, 2] as [number,number,number], scale: 1.3, color: '#C41E3A', delay: 0.0 },
  { position: [2.5, -1, 1.5] as [number,number,number], scale: 1.1, color: '#E8718A', delay: 2.1 },
  { position: [6, -1, 1] as [number,number,number], scale: 1.0, color: '#F5C2CB', delay: 1.9 },
]

// Atmospheric ground mist
function GroundMist() {
  const meshRef = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.15 + Math.sin(clock.getElapsedTime() * 0.3) * 0.05
    }
  })
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]}>
      <planeGeometry args={[40, 20]} />
      <meshBasicMaterial color="#2D0A14" transparent opacity={0.15} depthWrite={false} />
    </mesh>
  )
}

function GardenScene({ allBloom }: { allBloom: boolean }) {
  const [, setBloomCount] = useState(0)
  const handleBloom = useCallback(() => setBloomCount((c) => c + 1), [])

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} color="#FFE4E8" />
      <directionalLight
        position={[3, 8, 4]}
        intensity={1.5}
        color="#FFD0B0"
        castShadow
      />
      <pointLight position={[0, 4, 0]} intensity={1.0} color="#FF6B8A" distance={12} />
      <pointLight position={[-6, 3, 0]} intensity={0.6} color="#8B1A2A" distance={8} />
      <pointLight position={[6, 3, 0]} intensity={0.6} color="#8B1A2A" distance={8} />
      <pointLight position={[0, 1, 4]} intensity={0.5} color="#E8718A" distance={6} />
      {/* Soft fill from below */}
      <pointLight position={[0, -0.5, 0]} intensity={0.3} color="#6B1B2A" distance={10} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.05, 0]} receiveShadow>
        <planeGeometry args={[40, 25]} />
        <meshStandardMaterial color="#0D0308" roughness={1} />
      </mesh>

      {/* Ground mist */}
      <GroundMist />

      {/* Background dark gradient plane */}
      <mesh position={[0, 2, -8]}>
        <planeGeometry args={[30, 15]} />
        <meshBasicMaterial color="#0A0208" transparent opacity={0.95} />
      </mesh>

      {/* Roses */}
      {ROSE_CONFIGS.map((cfg, i) => (
        <Rose3D
          key={i}
          position={cfg.position}
          scale={cfg.scale}
          color={allBloom ? '#E8718A' : cfg.color}
          bloomDelay={allBloom ? i * 0.1 : cfg.delay}
          onBloom={handleBloom}
        />
      ))}

      <Fireflies count={30} />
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
    setTimeout(() => setHeartEffects((prev) => prev.filter((h) => h.id !== id)), 1500)
  }

  const handleContinue = () => {
    markComplete('flower-garden')
    nextScene()
  }

  return (
    <div
      className="scene-container"
      style={{
        background: 'radial-gradient(ellipse at 50% 100%, #2D0A14 0%, #1A0510 30%, #0A0208 70%, #050108 100%)',
      }}
    >
      <FloatingPetals count={18} />
      <GlowParticles count={25} />

      {/* Three.js Canvas */}
      <div
        style={{ position: 'absolute', inset: 0, zIndex: 3 }}
        onClick={handleCanvasClick}
      >
        <Canvas
          camera={{ position: [0, 1.8, 7], fov: 55 }}
          shadows
          gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
          onCreated={({ gl }) => {
            gl.toneMappingExposure = 1.2
          }}
        >
          <Suspense fallback={null}>
            <GardenScene allBloom={allBloom} />
          </Suspense>
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2.1}
            minPolarAngle={Math.PI / 5}
            autoRotate
            autoRotateSpeed={0.4}
            target={[0, 0.5, 0]}
          />
        </Canvas>
      </div>

      {/* Heart click effects */}
      <AnimatePresence>
        {heartEffects.map((h) => (
          <motion.div
            key={h.id}
            initial={{ opacity: 1, scale: 0.5, y: 0, x: '-50%' }}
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

      {/* Top vignette */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '35%',
          background: 'linear-gradient(to bottom, rgba(5,1,8,0.9) 0%, transparent 100%)',
          zIndex: 4,
          pointerEvents: 'none',
        }}
      />
      {/* Bottom vignette */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '20%',
          background: 'linear-gradient(to top, rgba(5,1,8,0.9) 0%, transparent 100%)',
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
            className="font-serif-display glow-rose"
            style={{
              fontSize: 'clamp(1.4rem, 5vw, 2.8rem)',
              color: '#FDF6EC',
              textShadow: '0 2px 30px rgba(0,0,0,0.9)',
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
          {!allBloom && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.5 }}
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
                boxShadow: '0 0 20px rgba(232,113,138,0.2)',
              }}
            >
              ✦ Bloom All Flowers
            </motion.button>
          )}

          <ContinueButton label="Continue Our Story" onClick={handleContinue} />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ delay: 3.5 }}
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
