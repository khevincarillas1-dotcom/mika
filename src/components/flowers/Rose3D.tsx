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

function createPetalShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.4, 0.2, 0.6, 0.8, 0, 1.2)
  shape.bezierCurveTo(-0.6, 0.8, -0.4, 0.2, 0, 0)
  return shape
}

function RosePetal({
  angle,
  radius,
  tilt,
  height,
  size,
  color,
  opacity,
}: {
  angle: number
  radius: number
  tilt: number
  height: number
  size: number
  color: THREE.Color
  opacity: number
}) {
  const geo = useMemo(() => {
    const shape = createPetalShape()
    const geo = new THREE.ShapeGeometry(shape, 12)
    // Center the geometry
    geo.translate(-0.0, -0.1, 0)
    return geo
  }, [])

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        side: THREE.DoubleSide,
        roughness: 0.3,
        metalness: 0.05,
        transparent: true,
        opacity,
      }),
    [color, opacity]
  )

  const x = Math.cos(angle) * radius
  const z = Math.sin(angle) * radius

  return (
    <mesh
      position={[x, height, z]}
      rotation={[tilt, angle + Math.PI / 2, 0]}
      scale={[size, size, size]}
      geometry={geo}
      material={mat}
    />
  )
}

export function Rose3D({
  position,
  scale = 1,
  color = '#C41E3A',
  bloomDelay = 0,
  onBloom,
}: RoseProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [bloomProgress, setBloomProgress] = useState(0)
  const [bloomed, setBloomed] = useState(false)
  const startTime = useRef<number | null>(null)

  const roseColor = useMemo(() => new THREE.Color(color), [color])
  const darkRoseColor = useMemo(() => new THREE.Color(color).multiplyScalar(0.7), [color])
  const stemColor = useMemo(() => new THREE.Color('#2A5A1A'), [])
  const leafColor = useMemo(() => new THREE.Color('#3A7A28'), [])

  const stemMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: stemColor, roughness: 0.9 }),
    [stemColor]
  )
  const leafMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: leafColor,
        side: THREE.DoubleSide,
        roughness: 0.8,
      }),
    [leafColor]
  )
  const centerMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: darkRoseColor,
        roughness: 0.4,
      }),
    [darkRoseColor]
  )

  useFrame(({ clock }) => {
    if (!groupRef.current) return

    const t = clock.getElapsedTime()

    if (startTime.current === null && t > bloomDelay) {
      startTime.current = t
    }

    if (startTime.current !== null) {
      const elapsed = t - startTime.current
      const p = Math.min(elapsed / 3, 1)
      // Ease in out
      const eased = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p
      setBloomProgress(eased)

      if (eased >= 1 && !bloomed) {
        setBloomed(true)
        onBloom?.()
      }
    }

    // Gentle sway
    groupRef.current.rotation.z = Math.sin(t * 0.4 + position[0] * 0.5) * 0.03
    groupRef.current.rotation.x = Math.sin(t * 0.3 + position[2] * 0.5) * 0.02
  })

  const stemHeight = bloomProgress * 2.5

  // Inner petals — 6 petals tight around center
  const innerPetals = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      angle: (i / 6) * Math.PI * 2,
      radius: 0.12,
      tilt: -Math.PI / 2 + 0.4,
      size: 0.18,
    }))
  }, [])

  // Mid petals — 8 petals opening outward
  const midPetals = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => ({
      angle: (i / 8) * Math.PI * 2 + Math.PI / 8,
      radius: 0.22,
      tilt: -Math.PI / 2 + 0.75,
      size: 0.22,
    }))
  }, [])

  // Outer petals — 10 petals fully open
  const outerPetals = useMemo(() => {
    return Array.from({ length: 10 }, (_, i) => ({
      angle: (i / 10) * Math.PI * 2,
      radius: 0.35,
      tilt: -Math.PI / 2 + 1.1,
      size: 0.26,
    }))
  }, [])

  if (bloomProgress < 0.02) return null

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Stem */}
      <mesh position={[0, (stemHeight / 2) - 0.5, 0]}>
        <cylinderGeometry args={[0.025, 0.04, stemHeight, 8]} />
        <primitive object={stemMat} />
      </mesh>

      {/* Leaves */}
      {bloomProgress > 0.25 && (
        <>
          {/* Left leaf */}
          <mesh
            position={[0.18, stemHeight * 0.35 - 0.5, 0]}
            rotation={[0.2, 0, -0.6]}
            scale={bloomProgress * 0.6}
          >
            <planeGeometry args={[0.5, 0.24]} />
            <primitive object={leafMat} />
          </mesh>
          {/* Right leaf */}
          <mesh
            position={[-0.18, stemHeight * 0.55 - 0.5, 0]}
            rotation={[0.2, 0, 0.6]}
            scale={bloomProgress * 0.55}
          >
            <planeGeometry args={[0.44, 0.2]} />
            <primitive object={leafMat} />
          </mesh>
        </>
      )}

      {/* Rose head group */}
      {bloomProgress > 0.15 && (
        <group position={[0, stemHeight - 0.5, 0]} scale={bloomProgress}>
          {/* Rose center sphere */}
          <mesh>
            <sphereGeometry args={[0.1, 16, 16]} />
            <primitive object={centerMat} />
          </mesh>

          {/* Inner petals */}
          {innerPetals.map((p, i) => (
            <RosePetal
              key={`inner-${i}`}
              angle={p.angle}
              radius={p.radius}
              tilt={p.tilt}
              height={0.05}
              size={p.size}
              color={darkRoseColor}
              opacity={Math.min(bloomProgress * 3, 1)}
            />
          ))}

          {/* Mid petals — appear after 40% bloom */}
          {bloomProgress > 0.4 &&
            midPetals.map((p, i) => (
              <RosePetal
                key={`mid-${i}`}
                angle={p.angle}
                radius={p.radius * ((bloomProgress - 0.4) / 0.6 + 0.5)}
                tilt={p.tilt}
                height={0.02}
                size={p.size}
                color={roseColor}
                opacity={Math.min((bloomProgress - 0.4) * 4, 1)}
              />
            ))}

          {/* Outer petals — appear after 65% bloom */}
          {bloomProgress > 0.65 &&
            outerPetals.map((p, i) => (
              <RosePetal
                key={`outer-${i}`}
                angle={p.angle}
                radius={p.radius * ((bloomProgress - 0.65) / 0.35 + 0.6)}
                tilt={p.tilt + ((bloomProgress - 0.65) / 0.35) * 0.3}
                height={-0.02}
                size={p.size}
                color={roseColor}
                opacity={Math.min((bloomProgress - 0.65) * 5, 0.95)}
              />
            ))}
        </group>
      )}
    </group>
  )
}
