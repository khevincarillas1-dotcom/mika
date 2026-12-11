import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../_lib/supabaseAdmin'
import { requireSession, requireAdmin } from '../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!requireSession(req)) {
      return res.status(401).json({ error: 'Unauthorized' })
    }
    try {
      const { data, error } = await supabaseAdmin
        .from('website_settings')
        .select('*')
        .single()

      if (error) return res.status(404).json({ error: 'Settings not found' })
      return res.status(200).json({ data })
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Server error' })
    }
  }

  if (req.method === 'PUT') {
    if (!requireAdmin(req)) {
      return res.status(401).json({ error: 'Admin access required' })
    }
    try {
      const updates = req.body as Record<string, unknown>
      const { data, error } = await supabaseAdmin
        .from('website_settings')
        .upsert({ id: 1, ...updates, updated_at: new Date().toISOString() })
        .select()
        .single()

      if (error) throw error
      return res.status(200).json({ data })
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Server error' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
