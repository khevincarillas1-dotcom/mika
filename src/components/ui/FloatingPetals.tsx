import { useEffect, useRef } from 'react'

interface Petal {
  x: number
  y: number
  size: number
  speed: number
  drift: number
  rotation: number
  rotationSpeed: number
  opacity: number
  color: string
  shape: number
}

const COLORS = [
  'rgba(232,113,138,0.7)',
  'rgba(245,194,203,0.6)',
  'rgba(212,175,122,0.5)',
  'rgba(253,246,236,0.5)',
  'rgba(107,27,42,0.6)',
]

export function FloatingPetals({ count = 20 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const petalsRef = useRef<Petal[]>([])
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    function createPetal(): Petal {
      return {
        x: Math.random() * canvas!.width,
        y: -20 - Math.random() * canvas!.height,
        size: 6 + Math.random() * 12,
        speed: 0.8 + Math.random() * 1.5,
        drift: (Math.random() - 0.5) * 1.5,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.05,
        opacity: 0.4 + Math.random() * 0.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: Math.floor(Math.random() * 3),
      }
    }

    petalsRef.current = Array.from({ length: count }, createPetal)

    function drawPetal(petal: Petal) {
      ctx!.save()
      ctx!.translate(petal.x, petal.y)
      ctx!.rotate(petal.rotation)
      ctx!.globalAlpha = petal.opacity
      ctx!.fillStyle = petal.color

      if (petal.shape === 0) {
        ctx!.beginPath()
        ctx!.ellipse(0, 0, petal.size / 2, petal.size, 0, 0, Math.PI * 2)
        ctx!.fill()
      } else if (petal.shape === 1) {
        const s = petal.size * 0.4
        ctx!.beginPath()
        ctx!.moveTo(0, s)
        ctx!.bezierCurveTo(s, 0, s * 2, -s, 0, -s * 1.5)
        ctx!.bezierCurveTo(-s * 2, -s, -s, 0, 0, s)
        ctx!.fill()
      } else {
        ctx!.beginPath()
        ctx!.ellipse(0, 0, petal.size * 0.3, petal.size * 0.6, 0, 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.restore()
    }

    function animate() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)

      petalsRef.current.forEach((petal) => {
        petal.y += petal.speed
        petal.x += petal.drift + Math.sin(petal.y * 0.02) * 0.5
        petal.rotation += petal.rotationSpeed

        if (petal.y > canvas!.height + 30) {
          petal.y = -20
          petal.x = Math.random() * canvas!.width
          petal.opacity = 0.4 + Math.random() * 0.5
        }

        drawPetal(petal)
      })

      rafRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(rafRef.current)
    }
  }, [count])

  return (
    <canvas
      ref={canvasRef}
      className="particle-canvas"
      style={{ zIndex: 1 }}
    />
  )
}
