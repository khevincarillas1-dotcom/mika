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

// Create a realistic petal shape using bezier curves
function createPetalGeometry(width: number, height: number, segments = 16): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(width * 0.5, height * 0.1, width * 0.6, height * 0.5, 0, height)
  shape.bezierCurveTo(-width * 0.6, height * 0.5, -width * 0.5, height * 0.1, 0, 0)

  const extrudeSettings = {
    depth: 0.01,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.01,
    bevelThickness: 0.01,
    curveSegments: segments,
  }
  return new THREE.ExtrudeGeometry(shape, extrudeSettings)
}

export function Rose3D({ position, scale = 1, color = '#C41E3A', bloomDelay = 0, onBloom }: RoseProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [bloomProgress, setBloomProgress] = useState(0)
  const [bloomed, setBloomed] = useState(false)
  const startTime = useRef<number | null>(null)

  const roseColor = useMemo(() => new THREE.Color(color), [color])
  const darkColor = useMemo(() => new THREE.Color(color).multiplyScalar(0.6), [color])
  const lightColor = useMemo(() => {
    const c = new THREE.Color(color)
    c.r = Math.min(c.r * 1.2, 1)
    c.g = Math.min(c.g * 1.2, 1)
    c.b = Math.min(c.b * 1.2, 1)
    return c
  }, [color])

  const stemMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1A4A10'),
    roughness: 0.8,
    metalness: 0,
  }), [])

  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2D6B1A'),
    roughness: 0.7,
    side: THREE.DoubleSide,
  }), [])

  const innerPetalMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: darkColor,
    roughness: 0.3,
    metalness: 0.1,
    side: THREE.DoubleSide,
  }), [darkColor])

  const midPetalMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: roseColor,
    roughness: 0.25,
    metalness: 0.1,
    side: THREE.DoubleSide,
  }), [roseColor])

  const outerPetalMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: lightColor,
    roughness: 0.2,
    metalness: 0.1,
    side: THREE.DoubleSide,
  }), [lightColor])

  // Petal geometries
  const innerPetalGeo = useMemo(() => createPetalGeometry(0.12, 0.22), [])
  const midPetalGeo = useMemo(() => createPetalGeometry(0.18, 0.32), [])
  const outerPetalGeo = useMemo(() => createPetalGeometry(0.22, 0.42), [])
  const leafGeo = useMemo(() => createPetalGeometry(0.2, 0.35), [])

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const t = clock.getElapsedTime()

    if (startTime.current === null && t > bloomDelay) {
      startTime.current = t
    }

    if (startTime.current !== null) {
      const elapsed = t - startTime.current
      const p = Math.min(elapsed / 3.5, 1)
      const eased = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p
      setBloomProgress(eased)
      if (eased >= 1 && !bloomed) {
        setBloomed(true)
        onBloom?.()
      }
    }

    // Gentle sway
    groupRef.current.rotation.z = Math.sin(t * 0.4 + position[0]) * 0.04
  })

  if (bloomProgress < 0.02) return null

  const stemH = bloomProgress * 2.8

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Stem */}
      <mesh position={[0, stemH / 2 - 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.035, stemH, 8]} />
        <primitive object={stemMat} />
      </mesh>

      {/* Leaves */}
      {bloomProgress > 0.2 && (
        <>
          <mesh
            position={[0.2, stemH * 0.3 - 1.2, 0.05]}
            rotation={[-0.3, 0.2, -0.7]}
            scale={[bloomProgress * 0.8, bloomProgress * 0.8, 1]}
            geometry={leafGeo}
          >
            <primitive object={leafMat} />
          </mesh>
          <mesh
            position={[-0.2, stemH * 0.5 - 1.2, 0.05]}
            rotation={[-0.3, -0.2, 0.7]}
            scale={[bloomProgress * 0.7, bloomProgress * 0.7, 1]}
            geometry={leafGeo}
          >
            <primitive object={leafMat} />
          </mesh>
        </>
      )}

      {/* Rose head */}
      {bloomProgress > 0.1 && (
        <group position={[0, stemH - 1.2, 0]}>
          {/* Rose center */}
          <mesh castShadow>
            <sphereGeometry args={[0.08 * bloomProgress, 12, 12]} />
            <meshStandardMaterial color={darkColor} roughness={0.5} />
          </mesh>

          {/* Sepal (green base) */}
          {[0, 72, 144, 216, 288].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            return (
              <mesh
                key={`sepal-${i}`}
                position={[Math.cos(rad) * 0.12, -0.08, Math.sin(rad) * 0.12]}
                rotation={[-Math.PI / 2 + 0.4, rad, 0]}
                scale={[bloomProgress * 0.5, bloomProgress * 0.5, 1]}
              >
                <primitive object={leafGeo} />
                <primitive object={leafMat} />
              </mesh>
            )
          })}

          {/* Inner petals — 5 petals, tight */}
          {[0, 72, 144, 216, 288].map((deg, i) => {
            const rad = (deg * Math.PI) / 180
            const openAngle = bloomProgress * 0.5
            return (
              <mesh
                key={`inner-${i}`}
                position={[
                  Math.cos(rad) * 0.1 * bloomProgress,
                  0.05,
                  Math.sin(rad) * 0.1 * bloomProgress,
                ]}
                rotation={[-Math.PI / 2 + openAngle, rad, 0]}
                geometry={innerPetalGeo}
                castShadow
              >
                <primitive object={innerPetalMat} />
              </mesh>
            )
          })}

          {/* Mid petals — 7 petals, more open */}
          {bloomProgress > 0.35 &&
            [0, 51, 103, 154, 206, 257, 309].map((deg, i) => {
              const rad = (deg * Math.PI) / 180
              const progress = Math.min((bloomProgress - 0.35) / 0.65, 1)
              const openAngle = 0.5 + progress * 0.7
              const radius = 0.15 + progress * 0.1
              return (
                <mesh
                  key={`mid-${i}`}
                  position={[
                    Math.cos(rad) * radius,
                    0,
                    Math.sin(rad) * radius,
                  ]}
                  rotation={[-Math.PI / 2 + openAngle, rad, 0]}
                  geometry={midPetalGeo}
                  castShadow
                >
                  <primitive object={midPetalMat} />
                </mesh>
              )
            })}

          {/* Outer petals — 9 petals, fully open */}
          {bloomProgress > 0.6 &&
            [0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg, i) => {
              const rad = (deg * Math.PI) / 180
              const progress = Math.min((bloomProgress - 0.6) / 0.4, 1)
              const openAngle = 0.9 + progress * 0.5
              const radius = 0.28 + progress * 0.08
              return (
                <mesh
                  key={`outer-${i}`}
                  position={[
                    Math.cos(rad) * radius,
                    -0.04,
                    Math.sin(rad) * radius,
                  ]}
                  rotation={[-Math.PI / 2 + openAngle, rad, 0]}
                  geometry={outerPetalGeo}
                  castShadow
                >
                  <primitive object={outerPetalMat} />
                </mesh>
              )
            })}
        </group>
      )}
    </group>
  )
}
