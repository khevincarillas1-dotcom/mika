import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface RoseProps {
  position: [number, number, number]
  scale?: number
  color?: string
  bloomDelay?: number
  onBloom?: () => void
}

export function Rose3D({ position, scale = 1, color = '#C41E3A', bloomDelay = 0, onBloom }: RoseProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [bloomed, setBloomed] = useState(false)
  const [bloomProgress, setBloomProgress] = useState(0)
  const startTime = useRef<number | null>(null)
  const hovered = useRef(false)
  void hovered // used for future hover interactions

  // Build petal geometry
  const petalShape = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.bezierCurveTo(0.3, 0.1, 0.5, 0.5, 0, 0.9)
    shape.bezierCurveTo(-0.5, 0.5, -0.3, 0.1, 0, 0)
    return shape
  }, [])

  const petalGeo = useMemo(() => {
    const geo = new THREE.ShapeGeometry(petalShape)
    return geo
  }, [petalShape])

  useFrame(({ clock }) => {
    if (!groupRef.current) return

    if (startTime.current === null && clock.getElapsedTime() > bloomDelay) {
      startTime.current = clock.getElapsedTime()
    }

    if (startTime.current !== null) {
      const elapsed = clock.getElapsedTime() - startTime.current
      const progress = Math.min(elapsed / 2.5, 1)
      setBloomProgress(progress)

      if (progress >= 1 && !bloomed) {
        setBloomed(true)
        onBloom?.()
      }
    }

    // Gentle sway
    const t = clock.getElapsedTime()
    groupRef.current.rotation.z = Math.sin(t * 0.5 + position[0]) * 0.05
  })

  const petalMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        side: THREE.DoubleSide,
        roughness: 0.4,
        metalness: 0.1,
        transparent: true,
        opacity: 0.95,
      }),
    [color]
  )

  const stemMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2D5A1B'),
        roughness: 0.8,
      }),
    []
  )

  const leafMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#3A7A28'),
        side: THREE.DoubleSide,
        roughness: 0.7,
      }),
    []
  )

  const stemHeight = bloomProgress * 2.2
  const roseScale = bloomProgress * scale

  return (
    <group ref={groupRef} position={position}>
      {/* Stem */}
      {bloomProgress > 0.05 && (
        <mesh position={[0, stemHeight / 2 - 1, 0]}>
          <cylinderGeometry args={[0.04, 0.06, stemHeight, 8]} />
          <primitive object={stemMaterial} />
        </mesh>
      )}

      {/* Leaves */}
      {bloomProgress > 0.3 && (
        <>
          <mesh
            position={[0.3, stemHeight * 0.4 - 1, 0]}
            rotation={[0, 0, -Math.PI / 4]}
            scale={[bloomProgress * 0.5, bloomProgress * 0.5, 1]}
          >
            <primitive object={petalGeo} />
            <primitive object={leafMaterial} />
          </mesh>
          <mesh
            position={[-0.3, stemHeight * 0.6 - 1, 0]}
            rotation={[0, 0, (Math.PI * 3) / 4]}
            scale={[bloomProgress * 0.4, bloomProgress * 0.4, 1]}
          >
            <primitive object={petalGeo} />
            <primitive object={leafMaterial} />
          </mesh>
        </>
      )}

      {/* Rose head */}
      {bloomProgress > 0.2 && (
        <group position={[0, stemHeight - 1, 0]} scale={roseScale}>
          {/* Rose center */}
          <mesh>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color={new THREE.Color('#8B0A1A')} roughness={0.5} />
          </mesh>

          {/* Inner petals */}
          {[0, 60, 120, 180, 240, 300].map((angle, i) => {
            const rad = (angle * Math.PI) / 180
            const openAngle = bloomProgress * 0.6
            return (
              <mesh
                key={`inner-${i}`}
                position={[
                  Math.cos(rad) * 0.2,
                  Math.sin(openAngle) * 0.1,
                  Math.sin(rad) * 0.2,
                ]}
                rotation={[
                  -Math.PI / 2 + openAngle * 0.8,
                  rad,
                  0,
                ]}
                scale={[0.3, 0.3, 1]}
              >
                <primitive object={petalGeo} />
                <primitive object={petalMaterial} />
              </mesh>
            )
          })}

          {/* Outer petals */}
          {bloomProgress > 0.5 &&
            [0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
              const rad = (angle * Math.PI) / 180
              const openAngle = (bloomProgress - 0.5) * 1.2
              return (
                <mesh
                  key={`outer-${i}`}
                  position={[
                    Math.cos(rad) * 0.35,
                    -Math.sin(openAngle) * 0.05,
                    Math.sin(rad) * 0.35,
                  ]}
                  rotation={[
                    -Math.PI / 2 + openAngle,
                    rad,
                    0,
                  ]}
                  scale={[0.45, 0.45, 1]}
                >
                  <primitive object={petalGeo} />
                  <primitive object={petalMaterial} />
                </mesh>
              )
            })}
        </group>
      )}
    </group>
  )
}
