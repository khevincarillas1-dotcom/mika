import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../../../_lib/supabaseAdmin'
import { requireAdmin } from '../../../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { id } = req.query as { id: string }
  if (!requireAdmin(req)) return res.status(401).json({ error: 'Admin access required' })

  // Clear all defaults then set new one
  await supabaseAdmin.from('music_tracks').update({ is_default: false }).neq('id', id)
  const { error } = await supabaseAdmin.from('music_tracks').update({ is_default: true }).eq('id', id)

  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ success: true })
}
