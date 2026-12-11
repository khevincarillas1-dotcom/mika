import type { VercelRequest, VercelResponse } from '@vercel/node'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '../_lib/supabaseAdmin'
import { signSessionToken } from '../_lib/auth'

// In-memory rate limit store (per Vercel function invocation — use Redis for production)
const attempts: Record<string, { count: number; resetAt: number }> = {}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Rate limiting: 5 attempts per IP per 10 minutes
  const ip = (req.headers['x-forwarded-for'] as string) || 'unknown'
  const now = Date.now()
  const record = attempts[ip]

  if (record) {
    if (now < record.resetAt) {
      if (record.count >= 5) {
        return res.status(429).json({ error: 'Too many attempts. Try again later.' })
      }
      record.count++
    } else {
      attempts[ip] = { count: 1, resetAt: now + 10 * 60 * 1000 }
    }
  } else {
    attempts[ip] = { count: 1, resetAt: now + 10 * 60 * 1000 }
  }

  const { pin } = req.body as { pin?: string }

  if (!pin || !/^\d{4}$/.test(pin)) {
    return res.status(400).json({ error: 'Invalid PIN format' })
  }

  try {
    // Fetch hashed PIN from database
    const { data, error } = await supabaseAdmin
      .from('pin_settings')
      .select('pin_hash')
      .single()

    if (error || !data) {
      return res.status(500).json({ error: 'PIN not configured' })
    }

    const isValid = await bcrypt.compare(pin, data.pin_hash)

    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Incorrect PIN' })
    }

    // Clear rate limit on success
    delete attempts[ip]

    const token = signSessionToken()
    return res.status(200).json({ success: true, token })
  } catch (err) {
    console.error('PIN verify error:', err)
    return res.status(500).json({ error: 'Server error' })
  }
}
