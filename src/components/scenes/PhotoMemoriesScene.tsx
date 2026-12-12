import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FloatingPetals } from '@/components/ui/FloatingPetals'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'
import { supabase } from '@/lib/supabase'
import type { Photo } from '@/types'

// Demo photos shown when no real photos are uploaded
const DEMO_PHOTOS: Photo[] = [
  {
    id: '1',
    title: 'Our First Photo',
    caption: 'The beginning of everything beautiful',
    memory_date: '2024-01-01',
    storage_path: '',
    display_order: 1,
    created_at: '',
  },
  {
    id: '2',
    title: 'A Moment to Remember',
    caption: 'Every moment with you is a treasure',
    memory_date: '2024-02-14',
    storage_path: '',
    display_order: 2,
    created_at: '',
  },
  {
    id: '3',
    title: 'Us, Always',
    caption: 'Two souls perfectly intertwined',
    memory_date: '2024-03-20',
    storage_path: '',
    display_order: 3,
    created_at: '',
  },
]

function PhotoPlaceholder({ index }: { index: number }) {
  const colors = [
    ['#2D0A14', '#6B1B2A'],
    ['#1A0510', '#4A0E20'],
    ['#0D0308', '#3D0A18'],
  ]
  const [from, to] = colors[index % colors.length]

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
      }}
    >
      <span style={{ fontSize: '3rem', opacity: 0.3 }}>♥</span>
      <p
        style={{
          color: 'rgba(253,246,236,0.3)',
          fontFamily: 'Lora, serif',
          fontSize: '0.8rem',
          letterSpacing: '0.1em',
        }}
      >
        Your photo here
      </p>
    </div>
  )
}

export function PhotoMemoriesScene() {
  const nextScene = useAppStore((s) => s.nextScene)
  const markComplete = useAppStore((s) => s.markSceneComplete)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const [floatingHearts, setFloatingHearts] = useState<number[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function loadPhotos() {
      try {
        const { data, error } = await supabase
          .from('photos')
          .select('*')
          .order('display_order')

        if (error || !data || data.length === 0) {
          setPhotos(DEMO_PHOTOS)
          setLoaded(true)
          return
        }

        // Get signed URLs
        const withUrls = await Promise.all(
          data.map(async (photo) => {
            if (!photo.storage_path) return photo
            const { data: urlData } = await supabase.storage
              .from('photos')
              .createSignedUrl(photo.storage_path, 3600)
            return { ...photo, public_url: urlData?.signedUrl }
          })
        )
        setPhotos(withUrls as Photo[])
      } catch {
        setPhotos(DEMO_PHOTOS)
      }
      setLoaded(true)
    }
    loadPhotos()
  }, [])

  const current = photos[currentIndex]

  const handleNext = () => {
    if (currentIndex < photos.length - 1) {
      setCurrentIndex((i) => i + 1)
      spawnHeart()
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1)
  }

  const spawnHeart = () => {
    const id = Date.now()
    setFloatingHearts((h) => [...h, id])
    setTimeout(() => setFloatingHearts((h) => h.filter((x) => x !== id)), 1500)
  }

  const handleContinue = () => {
    markComplete('photo-memories')
    nextScene()
  }

  if (!loaded) {
    return (
      <div
        className="scene-container"
        style={{
          background: '#0A0208',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          style={{
            width: 36,
            height: 36,
            border: '2px solid rgba(232,113,138,0.2)',
            borderTopColor: '#E8718A',
            borderRadius: '50%',
          }}
        />
      </div>
    )
  }

  return (
    <div
      className="scene-container"
      style={{
        background: 'radial-gradient(ellipse at 50% 30%, #1A0510 0%, #0A0208 60%, #050108 100%)',
        overflowY: 'auto',
      }}
    >
      <FloatingPetals count={12} />

      {/* Floating hearts */}
      <AnimatePresence>
        {floatingHearts.map((id) => (
          <motion.div
            key={id}
            initial={{ opacity: 1, y: 0, x: `${30 + Math.random() * 40}vw` }}
            animate={{ opacity: 0, y: -100 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              bottom: '30%',
              zIndex: 50,
              fontSize: '1.5rem',
              color: '#E8718A',
              pointerEvents: 'none',
            }}
          >
            ♥
          </motion.div>
        ))}
      </AnimatePresence>

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          minHeight: '100%',
          padding: '40px 16px 80px',
          gap: '24px',
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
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
            Scene III — Our Memories
          </div>
          <h2
            className="font-serif-display"
            style={{
              fontSize: 'clamp(1.4rem, 4vw, 2.4rem)',
              color: '#FDF6EC',
            }}
          >
            Our Photo Memories
          </h2>
        </motion.div>

        {/* Polaroid */}
        {current && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`photo-${currentIndex}`}
              initial={{ opacity: 0, x: 60, rotate: 3 }}
              animate={{ opacity: 1, x: 0, rotate: (currentIndex % 2 === 0 ? -1 : 1) * 1.5 }}
              exit={{ opacity: 0, x: -60, rotate: -3 }}
              transition={{ duration: 0.5 }}
              style={{ maxWidth: '340px', width: '90%' }}
            >
              <div
                className="polaroid"
                style={{ cursor: 'pointer', borderRadius: '2px' }}
                onClick={() => setLightbox(true)}
              >
                {/* Photo area */}
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '4/3',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  {current.public_url ? (
                    <img
                      src={current.public_url}
                      alt={current.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <PhotoPlaceholder index={currentIndex} />
                  )}
                </div>

                {/* Caption */}
                <div style={{ padding: '8px 4px 0' }}>
                  <p
                    className="font-handwritten"
                    style={{
                      color: '#2D1810',
                      fontSize: '1rem',
                      textAlign: 'center',
                      marginBottom: '4px',
                    }}
                  >
                    {current.caption || current.title}
                  </p>
                  {current.memory_date && (
                    <p
                      style={{
                        color: '#8B6B50',
                        fontSize: '0.75rem',
                        textAlign: 'center',
                        fontFamily: 'Lora, serif',
                      }}
                    >
                      {new Date(current.memory_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <motion.button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            whileTap={{ scale: 0.9 }}
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'rgba(107,27,42,0.4)',
              border: '1px solid rgba(232,113,138,0.3)',
              color: '#FDF6EC',
              fontSize: '1.2rem',
              cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
              opacity: currentIndex === 0 ? 0.3 : 1,
            }}
          >
            ‹
          </motion.button>

          <span
            style={{
              color: '#D4AF7A',
              fontFamily: 'Lora, serif',
              fontSize: '0.9rem',
            }}
          >
            {currentIndex + 1} / {photos.length}
          </span>

          <motion.button
            onClick={handleNext}
            disabled={currentIndex === photos.length - 1}
            whileTap={{ scale: 0.9 }}
            style={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'rgba(107,27,42,0.4)',
              border: '1px solid rgba(232,113,138,0.3)',
              color: '#FDF6EC',
              fontSize: '1.2rem',
              cursor: currentIndex === photos.length - 1 ? 'not-allowed' : 'pointer',
              opacity: currentIndex === photos.length - 1 ? 0.3 : 1,
            }}
          >
            ›
          </motion.button>
        </div>

        {/* Thumbnail strip */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            justifyContent: 'center',
            maxWidth: '400px',
          }}
        >
          {photos.map((_, i) => (
            <motion.button
              key={i}
              onClick={() => setCurrentIndex(i)}
              whileTap={{ scale: 0.9 }}
              animate={{ scale: i === currentIndex ? 1.2 : 1 }}
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: i === currentIndex ? '#E8718A' : 'rgba(232,113,138,0.3)',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            />
          ))}
        </div>

        <ContinueButton label="Continue to Our Videos" onClick={handleContinue} />
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && current && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100,
              background: 'rgba(5,1,8,0.95)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              cursor: 'zoom-out',
            }}
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: '90vw', maxHeight: '80vh', textAlign: 'center' }}
            >
              {current.public_url ? (
                <img
                  src={current.public_url}
                  alt={current.title}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '70vh',
                    borderRadius: '4px',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '70vw',
                    height: '50vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <PhotoPlaceholder index={currentIndex} />
                </div>
              )}
              <p
                className="font-handwritten"
                style={{
                  color: '#F5C2CB',
                  fontSize: '1.1rem',
                  marginTop: '16px',
                }}
              >
                {current.caption}
              </p>
              <p
                style={{
                  color: 'rgba(253,246,236,0.4)',
                  fontSize: '0.8rem',
                  fontFamily: 'Lora, serif',
                  marginTop: '8px',
                }}
              >
                Tap to close
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
