import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ContinueButton } from '@/components/ui/SceneTransition'
import { useAppStore } from '@/app/store'
import { supabase } from '@/lib/supabase'
import type { Video } from '@/types'

const DEMO_VIDEOS: Video[] = [
  {
    id: '1',
    title: 'Our Story',
    description: 'A compilation of our most beautiful moments together',
    storage_path: '',
    thumbnail_path: '',
    display_order: 1,
    created_at: '',
  },
]

export function VideoCompilationScene() {
  const nextScene = useAppStore((s) => s.nextScene)
  const markComplete = useAppStore((s) => s.markSceneComplete)
  const { setMusicPlaying, musicPlaying } = useAppStore()

  const [videos, setVideos] = useState<Video[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(1.0)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const wasMusicPlayingRef = useRef(false)

  useEffect(() => {
    async function loadVideos() {
      try {
        const { data, error } = await supabase
          .from('videos')
          .select('*')
          .order('display_order')

        if (error || !data || data.length === 0) {
          setVideos(DEMO_VIDEOS)
          return
        }

        const withUrls = await Promise.all(
          data.map(async (video) => {
            if (!video.storage_path) return video
            const { data: urlData } = await supabase.storage
              .from('videos')
              .createSignedUrl(video.storage_path, 7200)
            const { data: thumbData } = video.thumbnail_path
              ? await supabase.storage.from('videos').createSignedUrl(video.thumbnail_path, 7200)
              : { data: null }
            return { ...video, public_url: urlData?.signedUrl, thumbnail_url: thumbData?.signedUrl }
          })
        )
        setVideos(withUrls as Video[])
      } catch {
        setVideos(DEMO_VIDEOS)
      }
    }
    loadVideos()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const updateProgress = () => {
      if (video.duration) {
        setProgress(video.currentTime / video.duration)
        setDuration(video.duration)
      }
    }

    const onEnded = () => {
      setIsPlaying(false)
      // Resume background music when video ends
      if (wasMusicPlayingRef.current) {
        setMusicPlaying(true)
      }
      if (currentIndex < videos.length - 1) {
        setCurrentIndex((i) => i + 1)
      }
    }

    video.addEventListener('timeupdate', updateProgress)
    video.addEventListener('ended', onEnded)
    video.addEventListener('loadedmetadata', () => setDuration(video.duration))

    return () => {
      video.removeEventListener('timeupdate', updateProgress)
      video.removeEventListener('ended', onEnded)
    }
  }, [currentIndex, videos.length, setMusicPlaying])

  // Set video volume on mount
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = 1.0
      videoRef.current.muted = false
    }
  }, [currentIndex])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return

    if (isPlaying) {
      // Pause video — resume background music
      video.pause()
      setIsPlaying(false)
      if (wasMusicPlayingRef.current) {
        setMusicPlaying(true)
      }
    } else {
      // Play video — pause background music first
      wasMusicPlayingRef.current = musicPlaying
      setMusicPlaying(false)
      video.muted = false
      video.volume = volume
      video.play().then(() => setIsPlaying(true)).catch(() => {})
    }
  }

  const handleVolumeChange = (val: number) => {
    setVolume(val)
    if (videoRef.current) videoRef.current.volume = val
  }

  const handleMute = () => {
    const newMuted = !isMuted
    setIsMuted(newMuted)
    if (videoRef.current) videoRef.current.muted = newMuted
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value)
    setProgress(val)
    if (videoRef.current && duration) {
      videoRef.current.currentTime = val * duration
    }
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const handleSelectVideo = (i: number) => {
    // If switching videos while playing, pause first
    if (isPlaying && videoRef.current) {
      videoRef.current.pause()
      setIsPlaying(false)
    }
    setCurrentIndex(i)
    setProgress(0)
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const currentVideo = videos[currentIndex]

  return (
    <div
      className="scene-container"
      style={{ background: '#050108', overflowY: 'auto' }}
    >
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
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.7rem', letterSpacing: '0.3em', color: '#D4AF7A', textTransform: 'uppercase', fontFamily: 'Lora, serif', marginBottom: '8px' }}>
            Scene IV — Our Videos
          </div>
          <h2 className="font-serif-display" style={{ fontSize: 'clamp(1.4rem, 4vw, 2.4rem)', color: '#FDF6EC' }}>
            Our Video Compilation
          </h2>
        </motion.div>

        {/* Video player */}
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{
            width: '100%',
            maxWidth: '640px',
            background: '#000000',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid rgba(232,113,138,0.2)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
          }}
        >
          {/* Video element — contain so full video shows, no crop */}
          <div style={{ position: 'relative', background: '#000', width: '100%' }}>
            {currentVideo?.public_url ? (
              <video
                ref={videoRef}
                src={currentVideo.public_url}
                style={{
                  width: '100%',
                  maxHeight: '70vh',
                  objectFit: 'contain', // ← no cropping, full video visible
                  display: 'block',
                  background: '#000',
                }}
                playsInline
                poster={currentVideo.thumbnail_url}
                preload="metadata"
              />
            ) : (
              <div style={{
                width: '100%',
                aspectRatio: '16/9',
                background: 'linear-gradient(135deg, #1A0510 0%, #2D0A14 100%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '16px',
              }}>
                <span style={{ fontSize: '3rem', opacity: 0.3 }}>▶</span>
                <p style={{ color: 'rgba(253,246,236,0.3)', fontFamily: 'Lora, serif', fontSize: '0.85rem', textAlign: 'center', padding: '0 24px' }}>
                  Upload your videos in the Admin Dashboard
                </p>
              </div>
            )}

            {/* Play overlay */}
            <AnimatePresence>
              {!isPlaying && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={togglePlay}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'rgba(0,0,0,0.35)',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: '50%',
                      background: 'rgba(232,113,138,0.95)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 40px rgba(232,113,138,0.6)',
                    }}
                  >
                    <span style={{ color: 'white', fontSize: '1.6rem', marginLeft: '5px' }}>▶</span>
                  </motion.div>
                </motion.button>
              )}
            </AnimatePresence>

            {/* Pause button overlay when playing */}
            {isPlaying && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                onClick={togglePlay}
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(0,0,0,0.3)',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                <div style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'rgba(0,0,0,0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <span style={{ color: 'white', fontSize: '1.2rem' }}>⏸</span>
                </div>
              </motion.button>
            )}
          </div>

          {/* Controls bar */}
          <div style={{ padding: '10px 14px', background: 'rgba(5,1,8,0.98)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Progress bar */}
            <input
              type="range" min={0} max={1} step={0.001} value={progress}
              onChange={handleSeek}
              style={{ width: '100%', height: '4px', accentColor: '#E8718A', cursor: 'pointer' }}
            />

            {/* Controls row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {/* Prev */}
                <button onClick={() => handleSelectVideo(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}
                  style={{ background: 'none', border: 'none', color: currentIndex === 0 ? 'rgba(255,255,255,0.3)' : '#FDF6EC', cursor: currentIndex === 0 ? 'not-allowed' : 'pointer', fontSize: '1rem' }}>
                  ⏮
                </button>

                {/* Play/Pause */}
                <button onClick={togglePlay}
                  style={{ width: 36, height: 36, borderRadius: '50%', background: '#E8718A', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>
                  {isPlaying ? '⏸' : '▶'}
                </button>

                {/* Next */}
                <button onClick={() => handleSelectVideo(Math.min(videos.length - 1, currentIndex + 1))} disabled={currentIndex === videos.length - 1}
                  style={{ background: 'none', border: 'none', color: currentIndex === videos.length - 1 ? 'rgba(255,255,255,0.3)' : '#FDF6EC', cursor: currentIndex === videos.length - 1 ? 'not-allowed' : 'pointer', fontSize: '1rem' }}>
                  ⏭
                </button>

                {/* Time */}
                <span style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.72rem' }}>
                  {formatTime(progress * duration)} / {formatTime(duration)}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {/* Mute */}
                <button onClick={handleMute}
                  style={{ background: 'none', border: 'none', color: '#FDF6EC', cursor: 'pointer', fontSize: '0.9rem' }}>
                  {isMuted ? '🔇' : '🔊'}
                </button>

                {/* Volume */}
                <input type="range" min={0} max={1} step={0.05} value={volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  style={{ width: 60, accentColor: '#E8718A', cursor: 'pointer' }} />

                {/* Fullscreen */}
                <button onClick={toggleFullscreen}
                  style={{ background: 'none', border: 'none', color: '#FDF6EC', cursor: 'pointer', fontSize: '0.9rem' }}>
                  {isFullscreen ? '⊠' : '⛶'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Video title */}
        {currentVideo && (
          <motion.div key={currentIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center' }}>
            <h3 className="font-serif-elegant" style={{ fontSize: 'clamp(1.1rem, 3vw, 1.5rem)', color: '#FDF6EC', marginBottom: '4px' }}>
              {currentVideo.title}
            </h3>
            {currentVideo.description && (
              <p style={{ color: 'rgba(253,246,236,0.6)', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
                {currentVideo.description}
              </p>
            )}
          </motion.div>
        )}

        {/* Music notice when playing */}
        <AnimatePresence>
          {isPlaying && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              style={{ color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.8rem', fontStyle: 'italic' }}
            >
              🎵 Background music paused while video plays
            </motion.p>
          )}
        </AnimatePresence>

        {/* Playlist */}
        {videos.length > 1 && (
          <div style={{ width: '100%', maxWidth: '640px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {videos.map((v, i) => (
              <motion.button
                key={v.id}
                onClick={() => handleSelectVideo(i)}
                whileHover={{ x: 4 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 16px',
                  background: i === currentIndex ? 'rgba(107,27,42,0.5)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${i === currentIndex ? 'rgba(232,113,138,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span style={{ color: i === currentIndex ? '#E8718A' : 'rgba(253,246,236,0.4)', fontSize: '0.8rem', minWidth: '20px' }}>
                  {i === currentIndex && isPlaying ? '♪' : i + 1}
                </span>
                <span style={{ color: i === currentIndex ? '#FDF6EC' : 'rgba(253,246,236,0.7)', fontFamily: 'Lora, serif', fontSize: '0.9rem', flex: 1 }}>
                  {v.title}
                </span>
              </motion.button>
            ))}
          </div>
        )}

        <ContinueButton
          label="Continue Our Story"
          onClick={() => {
            // Resume music when leaving video scene
            if (wasMusicPlayingRef.current) setMusicPlaying(true)
            markComplete('video-compilation')
            nextScene()
          }}
        />
      </div>
    </div>
  )
}
