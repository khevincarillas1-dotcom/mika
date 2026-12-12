import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useDragControls } from 'framer-motion'
import { useAppStore } from '@/app/store'
import { supabase } from '@/lib/supabase'
import type { MusicTrack } from '@/types'

const DEMO_TRACKS: MusicTrack[] = [
  {
    id: '1',
    title: 'Our Song',
    artist: 'Upload in Admin',
    storage_path: '',
    is_default: true,
    display_order: 1,
    created_at: '',
  },
]

function SoundWaves({ playing }: { playing: boolean }) {
  const bars = [0.4, 0.7, 1, 0.8, 0.5, 0.9, 0.6, 1, 0.7, 0.4]

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', height: '20px' }}>
      {bars.map((h, i) => (
        <motion.div
          key={i}
          animate={
            playing
              ? {
                  scaleY: [h * 0.4, h, h * 0.6, h * 0.9, h * 0.3, h],
                }
              : { scaleY: 0.3 }
          }
          transition={
            playing
              ? {
                  duration: 0.6 + Math.random() * 0.4,
                  repeat: Infinity,
                  delay: i * 0.08,
                }
              : { duration: 0.3 }
          }
          style={{
            width: 3,
            height: 20,
            background: '#E8718A',
            borderRadius: 2,
            transformOrigin: 'bottom',
          }}
        />
      ))}
    </div>
  )
}

export function MusicPlayer() {
  const {
    musicPlaying,
    musicMuted,
    musicVolume,
    currentTrackIndex,
    setMusicPlaying,
    setMusicMuted,
    setMusicVolume,
    setCurrentTrackIndex,
    currentScene,
  } = useAppStore()

  const [tracks, setTracks] = useState<MusicTrack[]>([])
  const [expanded, setExpanded] = useState(false)
  const [, setInteracted] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const hasUserInteracted = useRef(false)

  // Load tracks directly from Supabase with signed URLs
  useEffect(() => {
    async function loadTracks() {
      try {
        const { data, error } = await supabase
          .from('music_tracks')
          .select('*')
          .order('display_order')

        if (error || !data || data.length === 0) {
          setTracks(DEMO_TRACKS)
          return
        }

        // Get signed URLs for each track
        const withUrls = await Promise.all(
          data.map(async (track) => {
            if (!track.storage_path) return track
            const { data: urlData } = await supabase.storage
              .from('music')
              .createSignedUrl(track.storage_path, 7200)
            return { ...track, public_url: urlData?.signedUrl }
          })
        )
        setTracks(withUrls as MusicTrack[])
      } catch {
        setTracks(DEMO_TRACKS)
      }
    }
    loadTracks()
  }, [])

  // Create/update audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
      audioRef.current.loop = true
    }
    const audio = audioRef.current
    audio.volume = musicMuted ? 0 : musicVolume

    const track = tracks[currentTrackIndex]
    if (track?.public_url && audio.src !== track.public_url) {
      audio.src = track.public_url
      audio.load()
      if (musicPlaying && hasUserInteracted.current) {
        audio.play().catch(() => {})
      }
    }

    return () => {}
  }, [tracks, currentTrackIndex])

  useEffect(() => {
    if (!audioRef.current) return
    audioRef.current.volume = musicMuted ? 0 : musicVolume
  }, [musicVolume, musicMuted])

  useEffect(() => {
    if (!audioRef.current || !hasUserInteracted.current) return
    if (musicPlaying) {
      audioRef.current.play().catch(() => {})
    } else {
      audioRef.current.pause()
    }
  }, [musicPlaying])

  const handleTogglePlay = () => {
    hasUserInteracted.current = true
    setInteracted(true)
    if (musicPlaying) {
      audioRef.current?.pause()
      setMusicPlaying(false)
    } else {
      const track = tracks[currentTrackIndex]
      if (track?.public_url && audioRef.current) {
        if (!audioRef.current.src || audioRef.current.src !== track.public_url) {
          audioRef.current.src = track.public_url
        }
        audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {})
      } else {
        setMusicPlaying(true)
      }
    }
  }

  const handleSelectTrack = (i: number) => {
    setCurrentTrackIndex(i)
    hasUserInteracted.current = true
    if (audioRef.current && tracks[i]?.public_url) {
      audioRef.current.src = tracks[i].public_url!
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {})
    }
  }

  const currentTrack = tracks[currentTrackIndex] || DEMO_TRACKS[0]

  const dragControls = useDragControls()

  // Don't show on entrance
  if (currentScene === 'entrance') return null

  return (
    <motion.div
      drag
      dragControls={dragControls}
      dragMomentum={false}
      dragElastic={0}
      whileDrag={{ scale: 1.05, opacity: 0.9 }}
      style={{
        position: 'fixed',
        bottom: '80px',
        right: '12px',
        zIndex: 200,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '8px',
        maxWidth: '180px',
        cursor: 'grab',
        touchAction: 'none',
      }}
    >
      {/* Expanded panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            style={{
              background: 'rgba(10,2,8,0.95)',
              border: '1px solid rgba(232,113,138,0.3)',
              borderRadius: '12px',
              padding: '16px',
              width: '240px',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
            }}
          >
            {/* Track info */}
            <div style={{ marginBottom: '12px' }}>
              <p
                style={{
                  color: '#FDF6EC',
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {currentTrack.title}
              </p>
              {currentTrack.artist && (
                <p
                  style={{
                    color: 'rgba(253,246,236,0.5)',
                    fontFamily: 'Lora, serif',
                    fontSize: '0.75rem',
                  }}
                >
                  {currentTrack.artist}
                </p>
              )}
            </div>

            {/* Volume control */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '12px',
              }}
            >
              <button
                onClick={() => setMusicMuted(!musicMuted)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#D4AF7A',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  padding: 0,
                }}
              >
                {musicMuted ? '🔇' : '🔊'}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                style={{ flex: 1, accentColor: '#E8718A', cursor: 'pointer' }}
              />
            </div>

            {/* Playlist */}
            {tracks.length > 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {tracks.map((t, i) => (
                  <button
                    key={t.id}
                    onClick={() => handleSelectTrack(i)}
                    style={{
                      background:
                        i === currentTrackIndex
                          ? 'rgba(107,27,42,0.5)'
                          : 'transparent',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '6px 8px',
                      color:
                        i === currentTrackIndex
                          ? '#E8718A'
                          : 'rgba(253,246,236,0.6)',
                      fontFamily: 'Lora, serif',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      width: '100%',
                    }}
                  >
                    {i === currentTrackIndex && musicPlaying ? '♪ ' : `${i + 1}. `}
                    {t.title}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main toggle button */}
      <motion.div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(10,2,8,0.92)',
          border: '1px solid rgba(232,113,138,0.35)',
          borderRadius: '30px',
          padding: '6px 10px',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
          cursor: 'grab',
          maxWidth: '160px',
        }}
        onClick={handleTogglePlay}
        whileTap={{ scale: 0.97 }}
      >
        {/* Drag indicator dots */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', opacity: 0.4, flexShrink: 0 }}>
          {[0,1,2].map(i => (
            <div key={i} style={{ display: 'flex', gap: '2px' }}>
              <div style={{ width: 2, height: 2, borderRadius: '50%', background: '#D4AF7A' }} />
              <div style={{ width: 2, height: 2, borderRadius: '50%', background: '#D4AF7A' }} />
            </div>
          ))}
        </div>
        <SoundWaves playing={musicPlaying} />
        <span
          style={{
            color: '#D4AF7A',
            fontFamily: 'Lora, serif',
            fontSize: '0.68rem',
            maxWidth: '65px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flexShrink: 1,
          }}
          onClick={(e) => { e.stopPropagation(); setExpanded((x) => !x) }}
        >
          {currentTrack.title}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            setExpanded((x) => !x)
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'rgba(253,246,236,0.5)',
            cursor: 'pointer',
            fontSize: '0.7rem',
            padding: '0 2px',
          }}
        >
          {expanded ? '▼' : '▲'}
        </button>
      </motion.div>
    </motion.div>
  )
}
