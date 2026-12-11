import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  life: number
  maxLife: number
  color: string
  pulse: number
  pulseSpeed: number
}

const PARTICLE_COLORS = [
  'rgba(232,113,138,',
  'rgba(212,175,122,',
  'rgba(245,194,203,',
  'rgba(253,246,236,',
]

export function GlowParticles({ count = 40 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)
  const particlesRef = useRef<Particle[]>([])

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

    function createParticle(): Particle {
      return {
        x: Math.random() * canvas!.width,
        y: Math.random() * canvas!.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.2 - Math.random() * 0.4,
        size: 1 + Math.random() * 3,
        opacity: 0.3 + Math.random() * 0.5,
        life: 0,
        maxLife: 120 + Math.random() * 180,
        color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03,
      }
    }

    particlesRef.current = Array.from({ length: count }, createParticle)

    function animate() {
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)

      particlesRef.current.forEach((p, i) => {
        p.life++
        p.x += p.vx
        p.y += p.vy
        p.pulse += p.pulseSpeed

        const lifeRatio = p.life / p.maxLife
        const alpha = p.opacity * (1 - lifeRatio) * (0.7 + 0.3 * Math.sin(p.pulse))
        const size = p.size * (1 - lifeRatio * 0.5)

        // Glow effect
        const gradient = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, size * 3)
        gradient.addColorStop(0, `${p.color}${alpha.toFixed(2)})`)
        gradient.addColorStop(1, `${p.color}0)`)

        ctx!.beginPath()
        ctx!.arc(p.x, p.y, size * 3, 0, Math.PI * 2)
        ctx!.fillStyle = gradient
        ctx!.fill()

        // Core
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, size * 0.5, 0, Math.PI * 2)
        ctx!.fillStyle = `${p.color}${Math.min(alpha * 1.5, 1).toFixed(2)})`
        ctx!.fill()

        if (p.life >= p.maxLife || p.y < -10 || p.x < -10 || p.x > canvas!.width + 10) {
          particlesRef.current[i] = createParticle()
        }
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
