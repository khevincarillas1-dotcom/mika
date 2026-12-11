import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface FirefliesProps {
  count?: number
}

export function Fireflies({ count = 30 }: FirefliesProps) {
  const meshRef = useRef<THREE.Points>(null)

  const { positions, phases, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    const speeds = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14
      positions[i * 3 + 1] = Math.random() * 5 - 1
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8
      phases[i] = Math.random() * Math.PI * 2
      speeds[i] = 0.3 + Math.random() * 0.7
    }

    return { positions, phases, speeds }
  }, [count])

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3))
    return geo
  }, [positions])

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.08,
        color: new THREE.Color('#D4AF7A'),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  )

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const t = clock.getElapsedTime()
    const posAttr = meshRef.current.geometry.getAttribute('position')

    for (let i = 0; i < count; i++) {
      const phase = phases[i]
      const speed = speeds[i]

      // Float in gentle curves
      posAttr.setX(i, positions[i * 3] + Math.sin(t * speed * 0.3 + phase) * 0.8)
      posAttr.setY(
        i,
        positions[i * 3 + 1] + Math.sin(t * speed * 0.4 + phase * 1.3) * 0.6
      )
      posAttr.setZ(i, positions[i * 3 + 2] + Math.cos(t * speed * 0.25 + phase * 0.7) * 0.5)
    }

    posAttr.needsUpdate = true

    // Flicker opacity
    const flickerOpacity = 0.6 + 0.4 * Math.sin(t * 2.5)
    material.opacity = flickerOpacity
  })

  return <points ref={meshRef} geometry={geometry} material={material} />
}
