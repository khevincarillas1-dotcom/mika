/**
 * Local development server
 * Runs the API endpoints locally so PIN verification works without Vercel CLI
 */
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

// Load .env.local
try {
  const env = readFileSync('.env.local', 'utf8')
  env.split('\n').forEach(line => {
    const [key, ...rest] = line.split('=')
    if (key && rest.length && !key.startsWith('#')) {
      process.env[key.trim()] = rest.join('=').trim()
    }
  })
} catch {}

const app = express()
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

const sb = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
)

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret'

// Rate limiting
const attempts = {}

// PIN verification
app.post('/api/authentication/verify-pin', async (req, res) => {
  const { pin } = req.body
  if (!pin || !/^\d{4}$/.test(pin)) {
    return res.status(400).json({ error: 'Invalid PIN format' })
  }

  const ip = req.ip || 'local'
  const now = Date.now()
  if (attempts[ip]) {
    if (now < attempts[ip].resetAt && attempts[ip].count >= 10) {
      return res.status(429).json({ error: 'Too many attempts. Try again later.' })
    }
    if (now > attempts[ip].resetAt) {
      attempts[ip] = { count: 1, resetAt: now + 10 * 60 * 1000 }
    } else {
      attempts[ip].count++
    }
  } else {
    attempts[ip] = { count: 1, resetAt: now + 10 * 60 * 1000 }
  }

  const { data, error } = await sb.from('pin_settings').select('pin_hash').single()
  if (error || !data) return res.status(500).json({ error: 'PIN not configured' })

  const isValid = await bcrypt.compare(pin, data.pin_hash)
  if (!isValid) return res.status(401).json({ success: false, error: 'Incorrect PIN' })

  delete attempts[ip]
  const token = jwt.sign({ type: 'session' }, JWT_SECRET, { expiresIn: '7d' })
  res.json({ success: true, token })
})

// Session verification
app.get('/api/authentication/verify-session', (req, res) => {
  const auth = req.headers['authorization']
  if (!auth) return res.json({ valid: false })
  const token = auth.split(' ')[1]
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    res.json({ valid: decoded.type === 'session' })
  } catch {
    res.json({ valid: false })
  }
})

// Admin login
app.post('/api/authentication/admin-login', async (req, res) => {
  const { username, password } = req.body
  const { data, error } = await sb.from('admin_users').select('*').eq('username', username).single()
  if (error || !data) return res.status(401).json({ success: false, error: 'Invalid credentials' })
  const valid = await bcrypt.compare(password, data.password_hash)
  if (!valid) return res.status(401).json({ success: false, error: 'Invalid credentials' })
  const token = jwt.sign({ type: 'admin' }, JWT_SECRET + '_admin', { expiresIn: '8h' })
  res.json({ success: true, token })
})

// Settings
app.get('/api/settings', async (req, res) => {
  const { data } = await sb.from('website_settings').select('*').single()
  res.json({ data })
})
app.put('/api/settings', async (req, res) => {
  const { data, error } = await sb.from('website_settings').upsert({ id: 1, ...req.body }).select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.json({ data })
})

// Letter
app.get('/api/settings/letter', async (req, res) => {
  const { data } = await sb.from('love_letters').select('*').single()
  res.json({ data })
})
app.put('/api/settings/letter', async (req, res) => {
  const { data, error } = await sb.from('love_letters').upsert({ id: 1, ...req.body }).select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.json({ data })
})

// Timeline
app.get('/api/settings/timeline', async (req, res) => {
  const { data } = await sb.from('relationship_timeline').select('*').order('display_order')
  res.json({ data: data || [] })
})
app.post('/api/settings/timeline', async (req, res) => {
  const { data, error } = await sb.from('relationship_timeline').insert(req.body).select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.json({ data })
})
app.delete('/api/settings/timeline/:id', async (req, res) => {
  await sb.from('relationship_timeline').delete().eq('id', req.params.id)
  res.json({ success: true })
})

// Surprise
app.get('/api/settings/surprise', async (req, res) => {
  const { data } = await sb.from('surprise_settings').select('*').single()
  res.json({ data: data || {} })
})
app.put('/api/settings/surprise', async (req, res) => {
  const { data, error } = await sb.from('surprise_settings').upsert({ id: 1, ...req.body }).select().single()
  if (error) return res.status(500).json({ error: error.message })
  res.json({ data })
})

// Photos
app.get('/api/media/photos', async (req, res) => {
  const { data } = await sb.from('photos').select('*').order('display_order')
  const withUrls = await Promise.all((data || []).map(async p => {
    if (!p.storage_path) return p
    const { data: u } = await sb.storage.from('photos').createSignedUrl(p.storage_path, 3600)
    return { ...p, public_url: u?.signedUrl }
  }))
  res.json({ data: withUrls })
})
app.delete('/api/media/photos/:id', async (req, res) => {
  const { data: p } = await sb.from('photos').select('storage_path').eq('id', req.params.id).single()
  if (p?.storage_path) await sb.storage.from('photos').remove([p.storage_path])
  await sb.from('photos').delete().eq('id', req.params.id)
  res.json({ success: true })
})

// Videos
app.get('/api/media/videos', async (req, res) => {
  const { data } = await sb.from('videos').select('*').order('display_order')
  const withUrls = await Promise.all((data || []).map(async v => {
    if (!v.storage_path) return v
    const { data: u } = await sb.storage.from('videos').createSignedUrl(v.storage_path, 7200)
    return { ...v, public_url: u?.signedUrl }
  }))
  res.json({ data: withUrls })
})
app.delete('/api/media/videos/:id', async (req, res) => {
  await sb.from('videos').delete().eq('id', req.params.id)
  res.json({ success: true })
})

// Music
app.get('/api/media/music', async (req, res) => {
  const { data } = await sb.from('music_tracks').select('*').order('display_order')
  const withUrls = await Promise.all((data || []).map(async t => {
    if (!t.storage_path) return t
    const { data: u } = await sb.storage.from('music').createSignedUrl(t.storage_path, 7200)
    return { ...t, public_url: u?.signedUrl }
  }))
  res.json({ data: withUrls })
})
app.delete('/api/media/music/:id', async (req, res) => {
  await sb.from('music_tracks').delete().eq('id', req.params.id)
  res.json({ success: true })
})

// Change PIN
app.post('/api/authentication/change-pin', async (req, res) => {
  const { newPin } = req.body
  if (!newPin || !/^\d{4}$/.test(newPin)) return res.status(400).json({ error: 'PIN must be 4 digits' })
  const hash = await bcrypt.hash(newPin, 12)
  const { error } = await sb.from('pin_settings').upsert({ id: 1, pin_hash: hash })
  if (error) return res.status(500).json({ error: error.message })
  res.json({ success: true })
})

app.listen(3001, () => {
  console.log('✅ API server running at http://localhost:3001')
})
