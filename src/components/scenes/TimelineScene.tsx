import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'
import { supabase } from '@/lib/supabase'
import type { TimelineMilestone } from '@/types'

const DEMO_MILESTONES: TimelineMilestone[] = [
  {
    id: '1',
    title: 'The Day We Met',
    description: 'The universe conspired to bring us together on this beautiful day. From the first moment I saw you, something in me knew.',
    milestone_date: '2024-01-15',
    category: 'first-meeting',
    display_order: 1,
    created_at: '',
  },
  {
    id: '2',
    title: 'Our First Conversation',
    description: 'We talked for hours and I realized you were unlike anyone I had ever met. Every word you said made me want to know you more.',
    milestone_date: '2024-01-16',
    category: 'first-meeting',
    display_order: 2,
    created_at: '',
  },
  {
    id: '3',
    title: 'Our First Date',
    description: 'Nervous and excited, we shared our first real moments together. It was everything I hoped it would be and more.',
    milestone_date: '2024-02-10',
    category: 'first-date',
    display_order: 3,
    created_at: '',
  },
  {
    id: '4',
    title: 'Official',
    description: 'The day I asked and you said yes. The moment we became us. I still smile every time I think about it.',
    milestone_date: '2024-02-14',
    category: 'official',
    display_order: 4,
    created_at: '',
  },
  {
    id: '5',
    title: 'Our First Monthsary',
    description: 'One whole month of you in my life. One month of laughs, of late nights, of discovering how perfectly we fit.',
    milestone_date: '2024-03-14',
    category: 'monthsary',
    display_order: 5,
    created_at: '',
  },
]

const CATEGORY_ICONS: Record<string, string> = {
  'first-meeting': '✨',
  'first-date': '🌹',
  official: '♥',
  special: '⭐',
  monthsary: '🌙',
}

const CATEGORY_COLORS: Record<string, string> = {
  'first-meeting': '#D4AF7A',
  'first-date': '#E8718A',
  official: '#C41E3A',
  special: '#F5C2CB',
  monthsary: '#6B1B2A',
}

function RelationshipCounter({ startDate }: { startDate: string }) {
  const [elapsed, setElapsed] = useState({ years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    const start = new Date(startDate || '2024-02-14').getTime()

    const update = () => {
      const now = Date.now()
      let diff = now - start
      if (diff < 0) diff = 0

      const totalSeconds = Math.floor(diff / 1000)
      const seconds = totalSeconds % 60
      const totalMinutes = Math.floor(totalSeconds / 60)
      const minutes = totalMinutes % 60
      const totalHours = Math.floor(totalMinutes / 60)
      const hours = totalHours % 24
      const totalDays = Math.floor(totalHours / 24)
      const days = totalDays % 30
      const totalMonths = Math.floor(totalDays / 30)
      const months = totalMonths % 12
      const years = Math.floor(totalMonths / 12)

      setElapsed({ years, months, days, hours, minutes, seconds })
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [startDate])

  const units = [
    { label: 'Years', value: elapsed.years },
    { label: 'Months', value: elapsed.months },
    { label: 'Days', value: elapsed.days },
    { label: 'Hours', value: elapsed.hours },
    { label: 'Minutes', value: elapsed.minutes },
    { label: 'Seconds', value: elapsed.seconds },
  ]

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '12px',
        width: '100%',
        maxWidth: '400px',
      }}
    >
      {units.map(({ label, value }) => (
        <div
          key={label}
          style={{
            background: 'rgba(107,27,42,0.3)',
            border: '1px solid rgba(232,113,138,0.3)',
            borderRadius: '8px',
            padding: '12px 8px',
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
          }}
        >
          <motion.div
            key={value}
            initial={{ scale: 1.2, color: '#E8718A' }}
            animate={{ scale: 1, color: '#FDF6EC' }}
            transition={{ duration: 0.3 }}
            className="font-serif-display"
            style={{ fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', lineHeight: 1 }}
          >
            {String(value).padStart(2, '0')}
          </motion.div>
          <div
            style={{
              fontSize: '0.65rem',
              color: '#D4AF7A',
              letterSpacing: '0.1em',
              fontFamily: 'Lora, serif',
              textTransform: 'uppercase',
              marginTop: '4px',
            }}
          >
            {label}
          </div>
        </div>
      ))}
    </div>
  )
}

export function TimelineScene() {
  const nextScene = useAppStore((s) => s.nextScene)
  const markComplete = useAppStore((s) => s.markSceneComplete)
  const settings = useAppStore((s) => s.settings)
  const [milestones, setMilestones] = useState<TimelineMilestone[]>([])
  const [selected, setSelected] = useState<TimelineMilestone | null>(null)

  const relationshipDate =
    (settings?.relationship_start_date as string) || '2024-02-14'

  useEffect(() => {
    async function loadTimeline() {
      try {
        const { data, error } = await supabase
          .from('relationship_timeline')
          .select('*')
          .order('display_order')
        if (error || !data || data.length === 0) {
          setMilestones(DEMO_MILESTONES)
          return
        }
        setMilestones(data as TimelineMilestone[])
      } catch {
        setMilestones(DEMO_MILESTONES)
      }
    }
    loadTimeline()
  }, [])

  const handleContinue = () => {
    markComplete('timeline')
    nextScene()
  }

  return (
    <div
      className="scene-container"
      style={{
        background: 'radial-gradient(ellipse at 50% 20%, #1A0510 0%, #0A0208 60%, #050108 100%)',
        overflowY: 'auto',
      }}
    >
      <FloatingPetals count={12} />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          minHeight: '100%',
          padding: '40px 16px 80px',
          gap: '32px',
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center' }}
        >
          <div
            style={{
              fontSize: '0.7rem',
              letterSpacing: '0.3em',
              color: '#D4AF7A',
              textTransform: 'uppercase',
              fontFamily: 'Lora, serif',
              marginBottom: '8px',
            }}
          >
            Scene V — Our Story
          </div>
          <h2
            className="font-serif-display"
            style={{
              fontSize: 'clamp(1.4rem, 4vw, 2.4rem)',
              color: '#FDF6EC',
              marginBottom: '8px',
            }}
          >
            Our Journey Together
          </h2>
          <p
            className="font-handwritten"
            style={{ color: '#E8718A', fontSize: '1.1rem' }}
          >
            Every moment, perfectly remembered
          </p>
        </motion.div>

        {/* Counter */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <p
            style={{
              color: '#D4AF7A',
              fontFamily: 'Lora, serif',
              fontSize: '0.85rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            Together for
          </p>
          <RelationshipCounter startDate={relationshipDate} />
        </motion.div>

        {/* Timeline */}
        <div style={{ width: '100%', maxWidth: '500px', position: 'relative' }}>
          {/* Center line */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              bottom: 0,
              width: '1px',
              background: 'linear-gradient(to bottom, transparent, #E8718A, #6B1B2A, #E8718A, transparent)',
              transform: 'translateX(-50%)',
              zIndex: 0,
            }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'relative', zIndex: 1 }}>
            {milestones.map((milestone, i) => (
              <motion.div
                key={milestone.id}
                initial={{ opacity: 0, x: i % 2 === 0 ? -40 : 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                style={{
                  display: 'flex',
                  justifyContent: i % 2 === 0 ? 'flex-start' : 'flex-end',
                  paddingLeft: i % 2 === 0 ? 0 : '50%',
                  paddingRight: i % 2 === 0 ? '50%' : 0,
                }}
              >
                <motion.button
                  onClick={() => setSelected(milestone)}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    background: 'rgba(107,27,42,0.4)',
                    border: `1px solid ${CATEGORY_COLORS[milestone.category]}50`,
                    borderRadius: '12px',
                    padding: '14px 16px',
                    textAlign: i % 2 === 0 ? 'left' : 'right',
                    cursor: 'pointer',
                    backdropFilter: 'blur(8px)',
                    width: '90%',
                    position: 'relative',
                  }}
                >
                  {/* Center dot */}
                  <div
                    style={{
                      position: 'absolute',
                      [i % 2 === 0 ? 'right' : 'left']: '-24px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: CATEGORY_COLORS[milestone.category],
                      border: '2px solid rgba(0,0,0,0.5)',
                      boxShadow: `0 0 10px ${CATEGORY_COLORS[milestone.category]}80`,
                    }}
                  />

                  <div style={{ fontSize: '1.2rem', marginBottom: '4px' }}>
                    {CATEGORY_ICONS[milestone.category]}
                  </div>
                  <div
                    style={{
                      color: '#FDF6EC',
                      fontFamily: 'Cormorant Garamond, serif',
                      fontSize: '1rem',
                      fontWeight: 500,
                      marginBottom: '4px',
                    }}
                  >
                    {milestone.title}
                  </div>
                  <div
                    style={{
                      color: CATEGORY_COLORS[milestone.category],
                      fontFamily: 'Lora, serif',
                      fontSize: '0.72rem',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {new Date(milestone.milestone_date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </div>
                </motion.button>
              </motion.div>
            ))}
          </div>
        </div>

        <ContinueButton label="One Last Surprise" onClick={handleContinue} />
      </div>

      {/* Milestone popup */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100,
              background: 'rgba(5,1,8,0.9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
            }}
          >
            <motion.div
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: 'linear-gradient(135deg, #1A0510 0%, #2D0A14 100%)',
                border: `1px solid ${CATEGORY_COLORS[selected.category]}50`,
                borderRadius: '16px',
                padding: '32px',
                maxWidth: '440px',
                width: '100%',
                textAlign: 'center',
                position: 'relative',
              }}
            >
              <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>
                {CATEGORY_ICONS[selected.category]}
              </div>
              <h3
                className="font-serif-display"
                style={{
                  fontSize: '1.6rem',
                  color: '#FDF6EC',
                  marginBottom: '8px',
                }}
              >
                {selected.title}
              </h3>
              <p
                style={{
                  color: CATEGORY_COLORS[selected.category],
                  fontFamily: 'Lora, serif',
                  fontSize: '0.85rem',
                  marginBottom: '20px',
                  letterSpacing: '0.05em',
                }}
              >
                {new Date(selected.milestone_date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
              <p
                className="font-serif-elegant"
                style={{
                  color: 'rgba(253,246,236,0.85)',
                  fontSize: '1.05rem',
                  lineHeight: 1.7,
                }}
              >
                {selected.description}
              </p>

              {selected.photo_url && (
                <img
                  src={selected.photo_url}
                  alt={selected.title}
                  style={{
                    width: '100%',
                    borderRadius: '8px',
                    marginTop: '20px',
                    maxHeight: '200px',
                    objectFit: 'cover',
                  }}
                />
              )}

              <button
                onClick={() => setSelected(null)}
                style={{
                  marginTop: '24px',
                  background: 'rgba(107,27,42,0.4)',
                  border: '1px solid rgba(232,113,138,0.3)',
                  borderRadius: '20px',
                  padding: '8px 24px',
                  color: '#FDF6EC',
                  fontFamily: 'Lora, serif',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
