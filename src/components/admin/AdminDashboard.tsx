import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import toast from 'react-hot-toast'
import bcrypt from 'bcryptjs'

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
  const [loggedIn, setLoggedIn] = useState(false)
  const [activeTab, setActiveTab] = useState<AdminTab>('general')
  const [creds, setCreds] = useState({ username: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('olu_admin') === 'true') setLoggedIn(true)
  }, [])

  const handleLogin = async () => {
    setLoginLoading(true)
    setLoginError('')
    try {
      // Fetch admin user from Supabase
      const { data, error } = await supabase
        .from('admin_users')
        .select('password_hash')
        .eq('username', creds.username)
        .single()

      if (error || !data) {
        setLoginError('Invalid username or password')
        setLoginLoading(false)
        return
      }

      const valid = await bcrypt.compare(creds.password, data.password_hash)
      if (!valid) {
        setLoginError('Invalid username or password')
        setLoginLoading(false)
        return
      }

      localStorage.setItem('olu_admin', 'true')
      setLoggedIn(true)
    } catch {
      setLoginError('Login failed. Try again.')
    }
    setLoginLoading(false)
  }

  if (!loggedIn) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse at 50% 50%, #1A0510 0%, #0A0208 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'rgba(45,10,20,0.8)',
            border: '1px solid rgba(232,113,138,0.3)',
            borderRadius: '16px',
            padding: '40px',
            width: '100%',
            maxWidth: '400px',
            backdropFilter: 'blur(20px)',
          }}
        >
          <h1 style={{ color: '#FDF6EC', fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', marginBottom: '8px', textAlign: 'center' }}>
            Admin Access
          </h1>
          <p style={{ color: '#D4AF7A', textAlign: 'center', fontFamily: 'Lora, serif', fontSize: '0.85rem', marginBottom: '32px' }}>
            Our Little Universe
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input
              type="text"
              placeholder="Username"
              value={creds.username}
              onChange={(e) => setCreds(c => ({ ...c, username: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              style={inputStyle}
            />
            <input
              type="password"
              placeholder="Password"
              value={creds.password}
              onChange={(e) => setCreds(c => ({ ...c, password: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              style={inputStyle}
            />
            {loginError && (
              <p style={{ color: '#ff9090', fontFamily: 'Lora, serif', fontSize: '0.85rem' }}>{loginError}</p>
            )}
            <button
              onClick={handleLogin}
              disabled={loginLoading}
              style={{
                background: 'linear-gradient(135deg, #6B1B2A 0%, #9B2D3E 100%)',
                border: '1px solid rgba(232,113,138,0.4)',
                borderRadius: '8px',
                padding: '14px',
                color: '#FDF6EC',
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '1.1rem',
                cursor: loginLoading ? 'not-allowed' : 'pointer',
                opacity: loginLoading ? 0.7 : 1,
                letterSpacing: '0.08em',
              }}
            >
              {loginLoading ? 'Checking...' : 'Enter Dashboard'}
            </button>
          </div>

          <p style={{ color: 'rgba(253,246,236,0.3)', fontFamily: 'Lora, serif', fontSize: '0.75rem', textAlign: 'center', marginTop: '24px' }}>
            Default: admin / admin123
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0A0208', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{
        background: 'rgba(45,10,20,0.95)',
        borderBottom: '1px solid rgba(232,113,138,0.2)',
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <h1 style={{ color: '#FDF6EC', fontFamily: 'Playfair Display, serif', fontSize: '1.2rem' }}>
          ✦ Our Little Universe — Admin
        </h1>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <a href="/" style={{ color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.85rem', textDecoration: 'none' }}>
            ← View Site
          </a>
          <button
            onClick={() => { localStorage.removeItem('olu_admin'); setLoggedIn(false) }}
            style={{ background: 'none', border: 'none', color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1 }}>
        {/* Sidebar */}
        <div style={{
          width: 'clamp(56px, 20vw, 200px)',
          minWidth: '56px',
          background: 'rgba(45,10,20,0.4)',
          borderRight: '1px solid rgba(232,113,138,0.15)',
          padding: '16px 0',
          overflowY: 'auto',
          flexShrink: 0,
        }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                width: '100%',
                padding: '12px 20px',
                background: activeTab === tab.id ? 'rgba(107,27,42,0.5)' : 'transparent',
                border: 'none',
                borderLeft: activeTab === tab.id ? '3px solid #E8718A' : '3px solid transparent',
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
              <span>{tab.icon}</span>{tab.label}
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

const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(232,113,138,0.3)',
  borderRadius: '8px',
  padding: '12px 16px',
  color: '#FDF6EC',
  fontFamily: 'Lora, serif',
  outline: 'none',
  width: '100%',
  fontSize: '0.95rem',
}

function AdminSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 style={{ color: '#FDF6EC', fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', marginBottom: '24px', paddingBottom: '12px', borderBottom: '1px solid rgba(232,113,138,0.2)' }}>
        {title}
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {children}
      </div>
    </div>
  )
}

function AdminInput({ label, value, onChange, type = 'text', multiline = false, rows = 4 }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; multiline?: boolean; rows?: number
}) {
  return (
    <div>
      <label style={{ color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
        {label}
      </label>
      {multiline ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} style={{ ...inputStyle, resize: 'vertical' } as React.CSSProperties} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle} />
      )}
    </div>
  )
}

function SaveButton({ onClick, saving }: { onClick: () => void; saving: boolean }) {
  return (
    <button onClick={onClick} disabled={saving} style={{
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
    }}>
      {saving ? 'Saving...' : 'Save Changes'}
    </button>
  )
}

function GeneralSettings() {
  const [form, setForm] = useState({ website_title: '', girlfriend_name: '', my_name: '', relationship_start_date: '', monthsary_date: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('website_settings').select('*').single().then(({ data }) => {
      if (data) setForm({ website_title: data.website_title || '', girlfriend_name: data.girlfriend_name || '', my_name: data.my_name || '', relationship_start_date: data.relationship_start_date || '', monthsary_date: data.monthsary_date || '' })
    })
  }, [])

  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('website_settings').upsert({ id: 1, ...form, updated_at: new Date().toISOString() })
    error ? toast.error('Failed to save') : toast.success('Settings saved! ✓')
    setSaving(false)
  }

  return (
    <AdminSection title="General Settings">
      <AdminInput label="Website Title" value={form.website_title} onChange={(v) => setForm({ ...form, website_title: v })} />
      <AdminInput label="Your Name" value={form.my_name} onChange={(v) => setForm({ ...form, my_name: v })} />
      <AdminInput label="Her Name" value={form.girlfriend_name} onChange={(v) => setForm({ ...form, girlfriend_name: v })} />
      <AdminInput label="Relationship Start Date" value={form.relationship_start_date} onChange={(v) => setForm({ ...form, relationship_start_date: v })} type="date" />
      <AdminInput label="Monthsary Date" value={form.monthsary_date} onChange={(v) => setForm({ ...form, monthsary_date: v })} type="date" />
      <SaveButton onClick={save} saving={saving} />
    </AdminSection>
  )
}

function LetterSettings() {
  const [form, setForm] = useState({ title: 'A Letter For You', content: '', signature: 'Forever yours', secret_message: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('love_letters').select('*').single().then(({ data }) => {
      if (data) setForm({ title: data.title || '', content: data.content || '', signature: data.signature || '', secret_message: data.secret_message || '' })
    })
  }, [])

  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('love_letters').upsert({ id: 1, ...form, updated_at: new Date().toISOString() })
    error ? toast.error('Failed to save') : toast.success('Letter saved! ✓')
    setSaving(false)
  }

  return (
    <AdminSection title="Love Letter">
      <AdminInput label="Letter Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
      <AdminInput label="Letter Content" value={form.content} onChange={(v) => setForm({ ...form, content: v })} multiline rows={14} />
      <AdminInput label="Signature" value={form.signature} onChange={(v) => setForm({ ...form, signature: v })} />
      <AdminInput label="Secret Message (hidden heart)" value={form.secret_message} onChange={(v) => setForm({ ...form, secret_message: v })} multiline rows={3} />
      <SaveButton onClick={save} saving={saving} />
    </AdminSection>
  )
}

function PhotoSettings() {
  const [photos, setPhotos] = useState<Array<{ id: string; title: string; caption: string; memory_date: string; storage_path: string }>>([])
  const [uploading, setUploading] = useState(false)

  const load = async () => {
    const { data } = await supabase.from('photos').select('*').order('display_order')
    if (data) setPhotos(data)
  }

  useEffect(() => { load() }, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files?.length) return
    setUploading(true)
    for (const file of Array.from(files)) {
      const path = `${Date.now()}-${file.name}`
      const { error: uploadError } = await supabase.storage.from('photos').upload(path, file)
      if (uploadError) { toast.error(`Failed: ${file.name}`); continue }
      await supabase.from('photos').insert({
        title: file.name.replace(/\.[^/.]+$/, ''),
        caption: '',
        storage_path: path,
        display_order: photos.length + 1,
      })
      toast.success(`Uploaded ${file.name} ✓`)
    }
    load()
    setUploading(false)
  }

  const handleDelete = async (id: string, path: string) => {
    if (!confirm('Delete this photo?')) return
    await supabase.storage.from('photos').remove([path])
    await supabase.from('photos').delete().eq('id', id)
    load()
    toast.success('Deleted ✓')
  }

  return (
    <AdminSection title="Photo Management">
      <div>
        <label htmlFor="photo-upload" style={{ display: 'inline-block', background: 'rgba(107,27,42,0.4)', border: '1px dashed rgba(232,113,138,0.5)', borderRadius: '8px', padding: '12px 24px', color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.9rem', cursor: 'pointer' }}>
          {uploading ? 'Uploading...' : '+ Upload Photos'}
        </label>
        <input id="photo-upload" type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: 'none' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
        {photos.map((p) => (
          <PhotoCard key={p.id} photo={p} onDelete={() => handleDelete(p.id, p.storage_path)} onUpdate={load} />
        ))}
      </div>
      {photos.length === 0 && <p style={{ color: 'rgba(253,246,236,0.4)', fontFamily: 'Lora, serif' }}>No photos yet. Upload your memories above.</p>}
    </AdminSection>
  )
}

function PhotoCard({ photo, onDelete, onUpdate }: { photo: { id: string; title: string; caption: string; memory_date: string; storage_path: string }; onDelete: () => void; onUpdate: () => void }) {
  const [url, setUrl] = useState('')
  const [editing, setEditing] = useState(false)
  const [caption, setCaption] = useState(photo.caption)
  const [date, setDate] = useState(photo.memory_date || '')

  useEffect(() => {
    if (photo.storage_path) {
      supabase.storage.from('photos').createSignedUrl(photo.storage_path, 3600).then(({ data }) => {
        if (data) setUrl(data.signedUrl)
      })
    }
  }, [photo.storage_path])

  const save = async () => {
    await supabase.from('photos').update({ caption, memory_date: date }).eq('id', photo.id)
    toast.success('Updated ✓')
    setEditing(false)
    onUpdate()
  }

  return (
    <div style={{ background: 'rgba(45,10,20,0.4)', border: '1px solid rgba(232,113,138,0.2)', borderRadius: '8px', overflow: 'hidden' }}>
      {url && <img src={url} alt={photo.title} style={{ width: '100%', height: '120px', objectFit: 'cover' }} />}
      {!url && <div style={{ width: '100%', height: '120px', background: 'rgba(107,27,42,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ color: 'rgba(253,246,236,0.3)', fontSize: '2rem' }}>♥</span></div>}
      <div style={{ padding: '10px' }}>
        {editing ? (
          <>
            <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption" style={{ ...inputStyle, marginBottom: '6px', fontSize: '0.8rem', padding: '6px 10px' }} />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ ...inputStyle, marginBottom: '8px', fontSize: '0.8rem', padding: '6px 10px' }} />
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={save} style={{ flex: 1, background: '#6B1B2A', border: 'none', borderRadius: '4px', padding: '5px', color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.75rem', cursor: 'pointer' }}>Save</button>
              <button onClick={() => setEditing(false)} style={{ flex: 1, background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '4px', padding: '5px', color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.75rem', cursor: 'pointer' }}>Cancel</button>
            </div>
          </>
        ) : (
          <>
            <p style={{ color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.8rem', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{photo.caption || photo.title}</p>
            {photo.memory_date && <p style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.7rem', marginBottom: '8px' }}>{photo.memory_date}</p>}
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={() => setEditing(true)} style={{ flex: 1, background: 'rgba(107,27,42,0.4)', border: '1px solid rgba(232,113,138,0.3)', borderRadius: '4px', padding: '4px', color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.72rem', cursor: 'pointer' }}>Edit</button>
              <button onClick={onDelete} style={{ flex: 1, background: 'none', border: '1px solid rgba(255,100,100,0.4)', borderRadius: '4px', padding: '4px', color: '#ff9090', fontFamily: 'Lora, serif', fontSize: '0.72rem', cursor: 'pointer' }}>Delete</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function VideoSettings() {
  const [videos, setVideos] = useState<Array<{ id: string; title: string; description: string; storage_path: string }>>([])
  const [uploading, setUploading] = useState(false)

  const load = async () => {
    const { data } = await supabase.from('videos').select('*').order('display_order')
    if (data) setVideos(data)
  }

  useEffect(() => { load() }, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const path = `${Date.now()}-${file.name}`
    const { error } = await supabase.storage.from('videos').upload(path, file)
    if (error) { toast.error('Upload failed'); setUploading(false); return }
    await supabase.from('videos').insert({ title: file.name.replace(/\.[^/.]+$/, ''), storage_path: path, display_order: videos.length + 1 })
    toast.success('Video uploaded ✓')
    load()
    setUploading(false)
  }

  const handleDelete = async (id: string, path: string) => {
    if (!confirm('Delete this video?')) return
    await supabase.storage.from('videos').remove([path])
    await supabase.from('videos').delete().eq('id', id)
    load()
    toast.success('Deleted ✓')
  }

  return (
    <AdminSection title="Video Management">
      <div>
        <label htmlFor="video-upload" style={{ display: 'inline-block', background: 'rgba(107,27,42,0.4)', border: '1px dashed rgba(232,113,138,0.5)', borderRadius: '8px', padding: '12px 24px', color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.9rem', cursor: 'pointer' }}>
          {uploading ? 'Uploading...' : '+ Upload Video'}
        </label>
        <input id="video-upload" type="file" accept="video/*" onChange={handleUpload} style={{ display: 'none' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {videos.map((v) => (
          <div key={v.id} style={{ background: 'rgba(45,10,20,0.4)', border: '1px solid rgba(232,113,138,0.2)', borderRadius: '8px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>{v.title}</p>
              {v.description && <p style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.75rem' }}>{v.description}</p>}
            </div>
            <button onClick={() => handleDelete(v.id, v.storage_path)} style={{ background: 'none', border: '1px solid rgba(255,100,100,0.4)', borderRadius: '4px', padding: '4px 10px', color: '#ff9090', fontFamily: 'Lora, serif', fontSize: '0.75rem', cursor: 'pointer' }}>Delete</button>
          </div>
        ))}
      </div>
      {videos.length === 0 && <p style={{ color: 'rgba(253,246,236,0.4)', fontFamily: 'Lora, serif' }}>No videos yet.</p>}
    </AdminSection>
  )
}

function MusicSettings() {
  const [tracks, setTracks] = useState<Array<{ id: string; title: string; artist: string; is_default: boolean; storage_path: string }>>([])
  const [uploading, setUploading] = useState(false)

  const load = async () => {
    const { data } = await supabase.from('music_tracks').select('*').order('display_order')
    if (data) setTracks(data)
  }

  useEffect(() => { load() }, [])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const path = `${Date.now()}-${file.name}`
    const { error } = await supabase.storage.from('music').upload(path, file)
    if (error) { toast.error('Upload failed'); setUploading(false); return }
    await supabase.from('music_tracks').insert({ title: file.name.replace(/\.[^/.]+$/, ''), storage_path: path, is_default: tracks.length === 0, display_order: tracks.length + 1 })
    toast.success('Track uploaded ✓')
    load()
    setUploading(false)
  }

  const handleDelete = async (id: string, path: string) => {
    if (!confirm('Delete this track?')) return
    await supabase.storage.from('music').remove([path])
    await supabase.from('music_tracks').delete().eq('id', id)
    load()
    toast.success('Deleted ✓')
  }

  const handleSetDefault = async (id: string) => {
    await supabase.from('music_tracks').update({ is_default: false }).neq('id', id)
    await supabase.from('music_tracks').update({ is_default: true }).eq('id', id)
    load()
    toast.success('Default track set ✓')
  }

  return (
    <AdminSection title="Music Management">
      <div>
        <label htmlFor="music-upload" style={{ display: 'inline-block', background: 'rgba(107,27,42,0.4)', border: '1px dashed rgba(232,113,138,0.5)', borderRadius: '8px', padding: '12px 24px', color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.9rem', cursor: 'pointer' }}>
          {uploading ? 'Uploading...' : '+ Upload MP3'}
        </label>
        <input id="music-upload" type="file" accept=".mp3,audio/*" onChange={handleUpload} style={{ display: 'none' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {tracks.map((t) => (
          <div key={t.id} style={{ background: 'rgba(45,10,20,0.4)', border: `1px solid ${t.is_default ? 'rgba(232,113,138,0.5)' : 'rgba(232,113,138,0.2)'}`, borderRadius: '8px', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <div>
              <p style={{ color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>{t.is_default && <span style={{ color: '#D4AF7A' }}>★ </span>}{t.title}</p>
              {t.artist && <p style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.75rem' }}>{t.artist}</p>}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {!t.is_default && <button onClick={() => handleSetDefault(t.id)} style={{ background: 'none', border: '1px solid rgba(212,175,122,0.4)', borderRadius: '4px', padding: '4px 10px', color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.75rem', cursor: 'pointer' }}>Set Default</button>}
              <button onClick={() => handleDelete(t.id, t.storage_path)} style={{ background: 'none', border: '1px solid rgba(255,100,100,0.4)', borderRadius: '4px', padding: '4px 10px', color: '#ff9090', fontFamily: 'Lora, serif', fontSize: '0.75rem', cursor: 'pointer' }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      {tracks.length === 0 && <p style={{ color: 'rgba(253,246,236,0.4)', fontFamily: 'Lora, serif' }}>No music yet. Upload your song above.</p>}
    </AdminSection>
  )
}

function TimelineSettings() {
  const [milestones, setMilestones] = useState<Array<{ id: string; title: string; description: string; milestone_date: string; category: string }>>([])
  const [form, setForm] = useState({ title: '', description: '', milestone_date: '', category: 'special' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    const { data } = await supabase.from('relationship_timeline').select('*').order('display_order')
    if (data) setMilestones(data)
  }

  useEffect(() => { load() }, [])

  const handleAdd = async () => {
    if (!form.title) return
    setSaving(true)
    const { error } = await supabase.from('relationship_timeline').insert({ ...form, display_order: milestones.length + 1 })
    error ? toast.error('Failed') : toast.success('Milestone added ✓')
    setForm({ title: '', description: '', milestone_date: '', category: 'special' })
    load()
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this milestone?')) return
    await supabase.from('relationship_timeline').delete().eq('id', id)
    load()
    toast.success('Deleted ✓')
  }

  return (
    <AdminSection title="Timeline Management">
      <div style={{ background: 'rgba(45,10,20,0.4)', border: '1px solid rgba(232,113,138,0.2)', borderRadius: '8px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <h3 style={{ color: '#D4AF7A', fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem' }}>Add New Milestone</h3>
        <AdminInput label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
        <AdminInput label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} multiline rows={3} />
        <AdminInput label="Date" value={form.milestone_date} onChange={(v) => setForm({ ...form, milestone_date: v })} type="date" />
        <div>
          <label style={{ color: '#D4AF7A', fontFamily: 'Lora, serif', fontSize: '0.8rem', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} style={{ ...inputStyle }}>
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
          <div key={m.id} style={{ background: 'rgba(45,10,20,0.4)', border: '1px solid rgba(232,113,138,0.2)', borderRadius: '8px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.9rem', marginBottom: '4px' }}>{m.title}</p>
              <p style={{ color: 'rgba(253,246,236,0.5)', fontFamily: 'Lora, serif', fontSize: '0.75rem' }}>{m.milestone_date} · {m.category}</p>
            </div>
            <button onClick={() => handleDelete(m.id)} style={{ background: 'none', border: '1px solid rgba(255,100,100,0.4)', borderRadius: '4px', padding: '4px 10px', color: '#ff9090', fontFamily: 'Lora, serif', fontSize: '0.75rem', cursor: 'pointer', flexShrink: 0 }}>Delete</button>
          </div>
        ))}
      </div>
      {milestones.length === 0 && <p style={{ color: 'rgba(253,246,236,0.4)', fontFamily: 'Lora, serif' }}>No milestones yet.</p>}
    </AdminSection>
  )
}

function SurpriseSettings() {
  const [form, setForm] = useState({ final_message: '', enable_confetti: true, enable_heart_rain: true })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    supabase.from('surprise_settings').select('*').single().then(({ data }) => {
      if (data) setForm({ final_message: data.final_message || '', enable_confetti: data.enable_confetti ?? true, enable_heart_rain: data.enable_heart_rain ?? true })
    })
  }, [])

  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('surprise_settings').upsert({ id: 1, ...form, updated_at: new Date().toISOString() })
    error ? toast.error('Failed') : toast.success('Saved ✓')
    setSaving(false)
  }

  return (
    <AdminSection title="Final Surprise">
      <AdminInput label="Final Message" value={form.final_message} onChange={(v) => setForm({ ...form, final_message: v })} multiline rows={6} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {[{ key: 'enable_confetti', label: 'Enable Confetti' }, { key: 'enable_heart_rain', label: 'Enable Heart Rain' }].map(({ key, label }) => (
          <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: '#FDF6EC', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
            <input type="checkbox" checked={form[key as keyof typeof form] as boolean} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} style={{ accentColor: '#E8718A', width: 16, height: 16 }} />
            {label}
          </label>
        ))}
      </div>
      <SaveButton onClick={save} saving={saving} />
    </AdminSection>
  )
}

function PinSettings() {
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const save = async () => {
    if (!/^\d{4}$/.test(newPin)) { setMsg('PIN must be exactly 4 digits'); return }
    if (newPin !== confirmPin) { setMsg('PINs do not match'); return }
    setSaving(true)
    try {
      const hash = await bcrypt.hash(newPin, 10)
      // Update in Supabase
      const { error } = await supabase.from('pin_settings').upsert({ id: 1, pin_hash: hash, updated_at: new Date().toISOString() })
      if (error) throw error
      setMsg('✓ PIN updated in database! Also update VITE_PIN_HASH in Vercel env variables to: ' + hash)
      toast.success('PIN updated!')
    } catch (e) {
      setMsg('Failed: ' + (e as Error).message)
    }
    setSaving(false)
  }

  return (
    <AdminSection title="PIN Management">
      <p style={{ color: 'rgba(253,246,236,0.6)', fontFamily: 'Lora, serif', fontSize: '0.9rem' }}>
        Change the 4-digit PIN used to access the site.
      </p>
      <AdminInput label="New PIN (4 digits)" value={newPin} onChange={setNewPin} type="password" />
      <AdminInput label="Confirm New PIN" value={confirmPin} onChange={setConfirmPin} type="password" />
      {msg && <p style={{ color: msg.includes('✓') ? '#90ffb0' : '#ff9090', fontFamily: 'Lora, serif', fontSize: '0.85rem', lineHeight: 1.6 }}>{msg}</p>}
      <SaveButton onClick={save} saving={saving} />
    </AdminSection>
  )
}
