import type { VercelRequest, VercelResponse } from '@vercel/node'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '../_lib/supabaseAdmin'
import { requireAdmin } from '../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!requireAdmin(req)) {
    return res.status(401).json({ error: 'Admin access required' })
  }

  const { currentPin, newPin } = req.body as { currentPin?: string; newPin?: string }

  if (!newPin || !/^\d{4}$/.test(newPin)) {
    return res.status(400).json({ error: 'New PIN must be exactly 4 digits' })
  }

  try {
    // Verify current PIN
    const { data } = await supabaseAdmin
      .from('pin_settings')
      .select('pin_hash')
      .single()

    if (data?.pin_hash && currentPin) {
      const valid = await bcrypt.compare(currentPin, data.pin_hash)
      if (!valid) {
        return res.status(401).json({ error: 'Current PIN is incorrect' })
      }
    }

    // Hash and store new PIN
    const newHash = await bcrypt.hash(newPin, 12)

    const { error } = await supabaseAdmin
      .from('pin_settings')
      .upsert({ id: 1, pin_hash: newHash, updated_at: new Date().toISOString() })

    if (error) throw error

    return res.status(200).json({ success: true })
  } catch (err) {
    console.error('Change PIN error:', err)
    return res.status(500).json({ error: 'Server error' })
  }
}
