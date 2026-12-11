import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { settingsApi, letterApi, photosApi, videosApi, musicApi, timelineApi, surpriseApi, authApi } from '@/lib/api'
import toast from 'react-hot-toast'

type AdminTab = 'general' | 'letter' | 'photos' | 'videos' | 'music' | 'timeline' | 'surprise' | 'pin'

const TABS: { id: AdminTab; label: string; icon: string }[] = [
  { id: 'general', label: 'General', icon: '⚙️' },
  { id: 'letter', label: 'Love Letter', icon: '✉️' },
  { id: 'photos', label: 'Photos', icon: '📸' },
  { id: 'videos', label: 'Videos', icon: '🎬' },
  { id: 'music', label: 'Music', icon: '🎵' },
  { id: 'timeline', label: 'Timeline', icon: '📅' },
  { id: 'surprise', label: 'Surprise', icon: '🎁' },
  { id: 'pin', label: 'PIN', icon: '🔐' },
]

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('general')
  const [loggedIn, setLoggedIn] = useState(false)
  const [adminCreds, setAdminCreds] = useState({ username: '', password: '' })
  const [loginError, setLoginError] = useState('')

  const handleLogin = async () => {
    try {
      const res = await authApi.adminLogin(adminCreds.username, adminCreds.password)
      if (res.success && res.token) {
        localStorage.setItem('olu_admin', res.token)
        setLoggedIn(true)
      } else {
        setLoginError('Invalid credentials')
      }
    } catch {
      // Dev fallback
      if (adminCreds.username === 'admin' && adminCreds.password === 'admin123') {
        localStorage.setItem('olu_admin', 'dev-admin-token')
        setLoggedIn(true)
      } else {
        setLoginError('Invalid credentials')
      }
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('olu_admin')
    if (token) setLoggedIn(true)
  }, [])

  if (!loggedIn) {
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#0A0208',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div
          style={{
            background: 'rgba(45,10,20,0.6)',
            border: '1px solid rgba(232,113,138,0.3)',
            borderRadius: '16px',
            padding: '40px',
            width: '100%',
            maxWidth: '400px',
          }}
        >
          <h1
            style={{
              color: '#FDF6EC',
              fontFamily: 'Playfair Display, serif',
              fontSize: '1.8rem',
              marginBottom: '8px',
              textAlign: 'center',
            }}
          >
            Admin Access
          </h1>
          <p
            style={{
              color: '#D4AF7A',
              textAlign: 'center',
              fontFamily: 'Lora, serif',
              fontSize: '0.85rem',
              marginBottom: '32px',
            }}
          >
            Our Little Universe — Admin Dashboard
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input
              type="text"
              placeholder="Username"
              value={adminCreds.username}
              onChange={(e) => setAdminCreds((c) => ({ ...c, username: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(232,113,138,0.3)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: '#FDF6EC',
                fontFamily: 'Lora, serif',
                outline: 'none',
                width: '100%',
              }}
            />
            <input
              type="password"
              placeholder="Password"
              value={adminCreds.password}
              onChange={(e) => setAdminCreds((c) => ({ ...c, password: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(232,113,138,0.3)',
                borderRadius: '8px',
                padding: '12px 16px',
                color: '#FDF6EC',
                fontFamily: 'Lora, serif',
                outline: 'none',
                width: '100%',
              }}
            />
            {loginError && (
              <p style={{ color: '#ff9090', fontFamily: 'Lora, serif', fontSize: '0.85rem' }}>
                {loginError}
              </p>
            )}
            <button
              onClick={handleLogin}
              style={{
                background: 'linear-gradient(135deg, #6B1B2A 0%, #9B2D3E 100%)',
                border: '1px solid rgba(232,113,138,0.4)',
                borderRadius: '8px',
                padding: '12px',
                color: '#FDF6EC',
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '1rem',
                cursor: 'pointer',
                letterSpacing: '0.08em',
              }}
            >
              Enter Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0A0208',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top bar */}
      <div
        style={{
          background: 'rgba(45,10,20,0.9)',
          borderBottom: '1px solid rgba(232,113,138,0.2)',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <h1
          style={{
            color: '#FDF6EC',
            fontFamily: 'Playfair Display, serif',
            fontSize: '1.3rem',
          }}
        >
          Our Little Universe — Admin
        </h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <a
            href="/"
            style={{
              color: '#D4AF7A',
              fontFamily: 'Lora, serif',
              fontSize: '0.85rem',
              textDecoration: 'none',
            }}
          >
            ← View Site
          </a>
          <button
            onClick={() => { localStorage.removeItem('olu_admin'); setLoggedIn(false) }}
            style={{
              background: 'none',
              border: 'none',
              color: 'rgba(253,246,236,0.5)',
              fontFamily: 'Lora, serif',
              fontSize: '0.85rem',
              cursor: 'pointer',
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        <div
          style={{
            width: '200px',
            minWidth: '200px',
            background: 'rgba(45,10,20,0.4)',
            borderRight: '1px solid rgba(232,113,138,0.15)',
            padding: '16px 0',
            position: 'sticky',
            top: '60px',
            height: 'calc(100vh - 60px)',
            overflowY: 'auto',
          }}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                width: '100%',
                padding: '12px 20px',
                background:
                  activeTab === tab.id ? 'rgba(107,27,42,0.5)' : 'transparent',
                border: 'none',
                borderLeft:
                  activeTab === tab.id
                    ? '3px solid #E8718A'
                    : '3px solid transparent',
                color: activeTab === tab.id ? '#FDF6EC' : 'rgba(253,246,236,0.6)',
                fontFamily: 'Lora, serif',
                fontSize: '0.9rem',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: '32px', overflowY: 'auto', maxHeight: 'calc(100vh - 60px)' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'general' && <GeneralSettings />}
              {activeTab === 'letter' && <LetterSettings />}
              {activeTab === 'photos' && <PhotoSettings />}
              {activeTab === 'videos' && <VideoSettings />}
              {activeTab === 'music' && <MusicSettings />}
              {activeTab === 'timeline' && <TimelineSettings />}
              {activeTab === 'surprise' && <SurpriseSettings />}
              {activeTab === 'pin' && <PinSettings />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// ─── Admin section components ───────────────────────────────────────────────

function AdminSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2
        style={{
          color: '#FDF6EC',
          fontFamily: 'Playfair Display, serif',
          fontSize: '1.5rem',
          marginBottom: '24px',
          paddingBottom: '12px',
          borderBottom: '1px solid rgba(232,113,138,0.2)',
        }}
      >
        {title}
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {children}
      </div>
    </div>
  )
}

function AdminInput({
  label,
  value,
  onChange,
  type = 'text',
  multiline = false,
  rows = 4,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  multiline?: boolean
  rows?: number
}) {
  const inputStyle = {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(232,113,138,0.3)',
    borderRadius: '8px',
    padding: '12px 16px',
    color: '#FDF6EC',
    fontFamily: 'Lora, serif',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
  }

  return (
    <div>
      <label
        style={{
          color: '#D4AF7A',
          fontFamily: 'Lora, serif',
          fontSize: '0.8rem',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          display: 'block',
          marginBottom: '6px',
        }}
      >
        {label}
      </label>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          style={{ ...inputStyle, resize: 'vertical' } as React.CSSProperties}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={inputStyle}
        />
      )}
    </div>
  )
}

function SaveButton({ onClick, saving }: { onClick: () => void; saving: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={saving}
      style={{
        background: 'linear-gradient(135deg, #6B1B2A 0%, #9B2D3E 100%)',
        border: '1px solid rgba(232,113,138,0.4)',
        borderRadius: '8px',
        padding: '10px 28px',
        color: '#FDF6EC',
        fontFamily: 'Cormorant Garamond, serif',
        fontSize: '1rem',
        cursor: saving ? 'not-allowed' : 'pointer',
        opacity: saving ? 0.7 : 1,
        letterSpacing: '0.06em',
        alignSelf: 'flex-start',
      }}
    >
      {saving ? 'Saving...' : 'Save Changes'}
    </button>
  )
}

function GeneralSettings() {
  const [form, setForm] = useState({
    website_title: 'Our Little Universe',
    girlfriend_name: '',
    my_name: '',
    relationship_start_date: '',
    monthsary_date: '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    settingsApi.get().then((res) => {
      if (res.data) setForm({ ...form, ...(res.data as typeof form) })
    }).catch(() => {})
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      await settingsApi.update(form)
      toast.success('Settings saved!')
    } catch {
      toast.error('Failed to save')
    }
    setSaving(false)
  }

  return (
    <AdminSection title="General Settings">
      <AdminInput label="Website Title" value={form.website_title} onChange={(v) => setForm({ ...form, website_title: v })} />
      <AdminInput label="Your Name" value={form.my_name} onChange={(v) => setForm({ ...form, my_name: v })} />
      <AdminInput label="Girlfriend's Name" value={form.girlfriend_name} onChange={(v) => setForm({ ...form, girlfriend_name: v })} />
      <AdminInput label="Relationship Start Date" value={form.relationship_start_date} onChange={(v) => setForm({ ...form, relationship_start_date: v })} type="date" />
      <AdminInput label="Monthsary Date" value={form.monthsary_date} onChange={(v) => setForm({ ...form, monthsary_date: v })} type="date" />
      <SaveButton onClick={save} saving={saving} />
    </AdminSection>
  )
}

function LetterSettings() {
  const [form, setForm] = useState({
    title: 'A Letter For You',
    content: '',
    signature: 'Forever yours',
    secret_message: '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    letterApi.get().then((res) => {
      if (res.data) setForm({ ...form, ...(res.data as typeof form) })
    }).catch(() => {})
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      await letterApi.update(form)
      toast.success('Letter saved!')
    } catch {
      toast.error('Failed to save')
    }
    setSaving(false)
  }

  return (
    <AdminSection title="Love Letter">
      <AdminInput label="Letter Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
      <AdminInput label="Letter Content" value={form.content} onChange={(v) => setForm({ ...form, content: v })} multiline rows={12} />
      <AdminInput label="Signature" value={form.signature} onChange={(v) => setForm({ ...form, signature: v })} />
      <AdminInput label="Secret Message (hidden heart)" value={form.secret_message} onChange={(v) => setForm({ ...form, secret_message: v })} multiline rows={3} />
      <SaveButton onClick={save} saving={saving} />
    </AdminSection>
  )
}

function PhotoSettings() {
  const [photos, setPhotos] = useState<Array<{ id: string; title: string; caption: string; memory_date: string; public_url?: string }>>([])
  const [uploading, setUploading] = useState(false)

  const load = () => {
    photosApi.list().then((res) => setPhotos((res.data as typeof photos) || [])).catch(() => {})
  }

  useEffect(load, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length) return
    setUploading(true)
    for (const file of Array.from(files)) {
      const fd = new FormData()
      fd.append('photo', file)
      fd.append('title', file.name.replace(/\.[^/.]+$/, ''))
      try {
        await photosApi.upload(fd)
        toast.success(`Uploaded ${file.name}`)
      } catch {
        toast.error(`Failed to upload ${file.name}`)
      }
    }
    load()
    setUploading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this photo?')) return
    try {
      await photosApi.delete(id)
      load()
      toast.success('Photo deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  return (
    <AdminSection title="Photo Management">
      <div>
        <label
          htmlFor="photo-upload"
          style={{
            display: 'inline-block',
            background: 'rgba(107,27,42,0.4)',
            border: '1px dashed rgba(232,113,138,0.5)',
            borderRadius: '8px',
            padding: '12px 24px',
            color: '#D4AF7A',
            fontFamily: 'Lora, serif',
            fontSize: '0.9rem',
            cursor: 'pointer',
            letterSpacing: '0.05em',
          }}
        >
          {uploading ? 'Uploading...' : '+ Upload Photos'}
        </label>
        <input
          id="photo-upload"
          type="file"
          accept="image/*"
          multiple
          onChange={handleUpload}
          style={{ display: 'none' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
        {photos.map((p) => (
          <div
            key={p.id}
            style={{
              background: 'rgba(45,10,20,0.4)',
              border: '1px solid rgba(232,113,138,0.2)',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          >
            {p.public_url && (
              <img
                src={p.public_url}
                alt={p.title}
                style={{ width: '100%', height: '120px', objectFit: 'cover' }}
              />
            )}
            <div style={{ padding: '10px' }}>
              <p style={{ color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.85rem', marginBottom: '4px' }}>
                {p.title}
              </p>
              <p style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.75rem' }}>
                {p.caption}
              </p>
              <button
                onClick={() => handleDelete(p.id)}
                style={{
                  marginTop: '8px',
                  background: 'none',
                  border: '1px solid rgba(255,100,100,0.4)',
                  borderRadius: '4px',
                  padding: '4px 10px',
                  color: '#ff9090',
                  fontFamily: 'Lora, serif',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {photos.length === 0 && (
        <p style={{ color: 'rgba(253,246,236,0.4)', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
          No photos uploaded yet. Add your favorite memories above.
        </p>
      )}
    </AdminSection>
  )
}

function VideoSettings() {
  const [videos, setVideos] = useState<Array<{ id: string; title: string; description: string }>>([])
  const [uploading, setUploading] = useState(false)

  const load = () => {
    videosApi.list().then((res) => setVideos((res.data as typeof videos) || [])).catch(() => {})
  }

  useEffect(load, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length) return
    setUploading(true)
    for (const file of Array.from(files)) {
      const fd = new FormData()
      fd.append('video', file)
      fd.append('title', file.name.replace(/\.[^/.]+$/, ''))
      try {
        await videosApi.upload(fd)
        toast.success(`Uploaded ${file.name}`)
      } catch {
        toast.error(`Failed: ${file.name}`)
      }
    }
    load()
    setUploading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this video?')) return
    try {
      await videosApi.delete(id)
      load()
      toast.success('Video deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  return (
    <AdminSection title="Video Management">
      <div>
        <label
          htmlFor="video-upload"
          style={{
            display: 'inline-block',
            background: 'rgba(107,27,42,0.4)',
            border: '1px dashed rgba(232,113,138,0.5)',
            borderRadius: '8px',
            padding: '12px 24px',
            color: '#D4AF7A',
            fontFamily: 'Lora, serif',
            fontSize: '0.9rem',
            cursor: 'pointer',
            letterSpacing: '0.05em',
          }}
        >
          {uploading ? 'Uploading...' : '+ Upload Videos'}
        </label>
        <input
          id="video-upload"
          type="file"
          accept="video/*"
          multiple
          onChange={handleUpload}
          style={{ display: 'none' }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {videos.map((v) => (
          <div
            key={v.id}
            style={{
              background: 'rgba(45,10,20,0.4)',
              border: '1px solid rgba(232,113,138,0.2)',
              borderRadius: '8px',
              padding: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <p style={{ color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
                {v.title}
              </p>
              {v.description && (
                <p style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.75rem' }}>
                  {v.description}
                </p>
              )}
            </div>
            <button
              onClick={() => handleDelete(v.id)}
              style={{
                background: 'none',
                border: '1px solid rgba(255,100,100,0.4)',
                borderRadius: '4px',
                padding: '4px 10px',
                color: '#ff9090',
                fontFamily: 'Lora, serif',
                fontSize: '0.75rem',
                cursor: 'pointer',
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {videos.length === 0 && (
        <p style={{ color: 'rgba(253,246,236,0.4)', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
          No videos yet. Upload your special moments above.
        </p>
      )}
    </AdminSection>
  )
}

function MusicSettings() {
  const [tracks, setTracks] = useState<Array<{ id: string; title: string; artist: string; is_default: boolean }>>([])
  const [uploading, setUploading] = useState(false)

  const load = () => {
    musicApi.list().then((res) => setTracks((res.data as typeof tracks) || [])).catch(() => {})
  }

  useEffect(load, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('track', file)
    fd.append('title', file.name.replace(/\.[^/.]+$/, ''))
    try {
      await musicApi.upload(fd)
      toast.success('Track uploaded!')
      load()
    } catch {
      toast.error('Upload failed')
    }
    setUploading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this track?')) return
    try {
      await musicApi.delete(id)
      load()
      toast.success('Track deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleSetDefault = async (id: string) => {
    try {
      await musicApi.setDefault(id)
      load()
      toast.success('Default track set!')
    } catch {
      toast.error('Failed')
    }
  }

  return (
    <AdminSection title="Music Management">
      <div>
        <label
          htmlFor="music-upload"
          style={{
            display: 'inline-block',
            background: 'rgba(107,27,42,0.4)',
            border: '1px dashed rgba(232,113,138,0.5)',
            borderRadius: '8px',
            padding: '12px 24px',
            color: '#D4AF7A',
            fontFamily: 'Lora, serif',
            fontSize: '0.9rem',
            cursor: 'pointer',
          }}
        >
          {uploading ? 'Uploading...' : '+ Upload MP3'}
        </label>
        <input
          id="music-upload"
          type="file"
          accept=".mp3,audio/*"
          onChange={handleUpload}
          style={{ display: 'none' }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {tracks.map((t) => (
          <div
            key={t.id}
            style={{
              background: 'rgba(45,10,20,0.4)',
              border: `1px solid ${t.is_default ? 'rgba(232,113,138,0.5)' : 'rgba(232,113,138,0.2)'}`,
              borderRadius: '8px',
              padding: '12px 16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div>
              <p style={{ color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
                {t.is_default && <span style={{ color: '#D4AF7A' }}>★ </span>}
                {t.title}
              </p>
              {t.artist && (
                <p style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.75rem' }}>
                  {t.artist}
                </p>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {!t.is_default && (
                <button
                  onClick={() => handleSetDefault(t.id)}
                  style={{
                    background: 'none',
                    border: '1px solid rgba(212,175,122,0.4)',
                    borderRadius: '4px',
                    padding: '4px 10px',
                    color: '#D4AF7A',
                    fontFamily: 'Lora, serif',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  Set Default
                </button>
              )}
              <button
                onClick={() => handleDelete(t.id)}
                style={{
                  background: 'none',
                  border: '1px solid rgba(255,100,100,0.4)',
                  borderRadius: '4px',
                  padding: '4px 10px',
                  color: '#ff9090',
                  fontFamily: 'Lora, serif',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {tracks.length === 0 && (
        <p style={{ color: 'rgba(253,246,236,0.4)', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
          No music tracks yet. Upload your favorite song above.
        </p>
      )}
    </AdminSection>
  )
}

function TimelineSettings() {
  const [milestones, setMilestones] = useState<Array<{
    id: string; title: string; description: string; milestone_date: string; category: string;
  }>>([])
  const [form, setForm] = useState({ title: '', description: '', milestone_date: '', category: 'special' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    timelineApi.list().then((res) => setMilestones((res.data as typeof milestones) || [])).catch(() => {})
  }

  useEffect(load, [])

  const handleAdd = async () => {
    if (!form.title) return
    setSaving(true)
    try {
      await timelineApi.create(form)
      setForm({ title: '', description: '', milestone_date: '', category: 'special' })
      load()
      toast.success('Milestone added!')
    } catch {
      toast.error('Failed to add')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this milestone?')) return
    try {
      await timelineApi.delete(id)
      load()
      toast.success('Deleted')
    } catch {
      toast.error('Failed')
    }
  }

  return (
    <AdminSection title="Timeline Management">
      <div
        style={{
          background: 'rgba(45,10,20,0.4)',
          border: '1px solid rgba(232,113,138,0.2)',
          borderRadius: '8px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <h3 style={{ color: '#D4AF7A', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem' }}>
          Add New Milestone
        </h3>
        <AdminInput label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
        <AdminInput label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} multiline rows={3} />
        <AdminInput label="Date" value={form.milestone_date} onChange={(v) => setForm({ ...form, milestone_date: v })} type="date" />
        <div>
          <label style={{ color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
            Category
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(232,113,138,0.3)',
              borderRadius: '8px',
              padding: '12px 16px',
              color: '#FDF6EC',
              fontFamily: 'Lora, serif',
              width: '100%',
              outline: 'none',
            }}
          >
            <option value="first-meeting">First Meeting</option>
            <option value="first-date">First Date</option>
            <option value="official">Official</option>
            <option value="special">Special Moment</option>
            <option value="monthsary">Monthsary</option>
          </select>
        </div>
        <SaveButton onClick={handleAdd} saving={saving} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {milestones.map((m) => (
          <div
            key={m.id}
            style={{
              background: 'rgba(45,10,20,0.4)',
              border: '1px solid rgba(232,113,138,0.2)',
              borderRadius: '8px',
              padding: '14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
            }}
          >
            <div>
              <p style={{ color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.9rem', marginBottom: '4px' }}>
                {m.title}
              </p>
              <p style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.75rem' }}>
                {m.milestone_date} · {m.category}
              </p>
            </div>
            <button
              onClick={() => handleDelete(m.id)}
              style={{
                background: 'none',
                border: '1px solid rgba(255,100,100,0.4)',
                borderRadius: '4px',
                padding: '4px 10px',
                color: '#ff9090',
                fontFamily: 'Lora, serif',
                fontSize: '0.75rem',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </AdminSection>
  )
}

function SurpriseSettings() {
  const [form, setForm] = useState({ final_message: '', enable_confetti: true, enable_heart_rain: true })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    surpriseApi.get().then((res) => {
      if (res.data) setForm({ ...form, ...(res.data as typeof form) })
    }).catch(() => {})
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      await surpriseApi.update(form)
      toast.success('Surprise settings saved!')
    } catch {
      toast.error('Failed to save')
    }
    setSaving(false)
  }

  return (
    <AdminSection title="Final Surprise">
      <AdminInput
        label="Final Message"
        value={form.final_message}
        onChange={(v) => setForm({ ...form, final_message: v })}
        multiline
        rows={6}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {[
          { key: 'enable_confetti', label: 'Enable Confetti' },
          { key: 'enable_heart_rain', label: 'Enable Heart Rain' },
        ].map(({ key, label }) => (
          <label
            key={key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              cursor: 'pointer',
              color: '#FDF6EC',
              fontFamily: 'Lora, serif',
              fontSize: '0.9rem',
            }}
          >
            <input
              type="checkbox"
              checked={form[key as keyof typeof form] as boolean}
              onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
              style={{ accentColor: '#E8718A', width: 16, height: 16 }}
            />
            {label}
          </label>
        ))}
      </div>
      <SaveButton onClick={save} saving={saving} />
    </AdminSection>
  )
}

function PinSettings() {
  const [form, setForm] = useState({ currentPin: '', newPin: '', confirmPin: '' })
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const save = async () => {
    if (form.newPin.length !== 4 || !/^\d{4}$/.test(form.newPin)) {
      setMsg('PIN must be exactly 4 digits')
      return
    }
    if (form.newPin !== form.confirmPin) {
      setMsg('PINs do not match')
      return
    }
    setSaving(true)
    try {
      await authApi.changePin(form.currentPin, form.newPin)
      setMsg('PIN changed successfully!')
      setForm({ currentPin: '', newPin: '', confirmPin: '' })
      toast.success('PIN updated!')
    } catch (e: unknown) {
      setMsg((e as Error).message || 'Failed to change PIN')
    }
    setSaving(false)
  }

  return (
    <AdminSection title="PIN Management">
      <p style={{ color: 'rgba(253,246,236,0.6)', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
        Change the 4-digit PIN used to access the romantic experience.
      </p>
      <AdminInput label="Current PIN" value={form.currentPin} onChange={(v) => setForm({ ...form, currentPin: v })} type="password" />
      <AdminInput label="New PIN (4 digits)" value={form.newPin} onChange={(v) => setForm({ ...form, newPin: v })} type="password" />
      <AdminInput label="Confirm New PIN" value={form.confirmPin} onChange={(v) => setForm({ ...form, confirmPin: v })} type="password" />
      {msg && (
        <p style={{ color: msg.includes('success') ? '#90ffb0' : '#ff9090', fontFamily: 'Lora, serif', fontSize: '0.85rem' }}>
          {msg}
        </p>
      )}
      <SaveButton onClick={save} saving={saving} />
    </AdminSection>
  )
}
