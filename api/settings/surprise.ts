import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../_lib/supabaseAdmin'
import { requireSession, requireAdmin } from '../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!requireSession(req)) return res.status(401).json({ error: 'Unauthorized' })

    const { data } = await supabaseAdmin.from('surprise_settings').select('*').single()
    return res.status(200).json({ data: data || {} })
  }

  if (req.method === 'PUT') {
    if (!requireAdmin(req)) return res.status(401).json({ error: 'Admin access required' })

    const { data, error } = await supabaseAdmin
      .from('surprise_settings')
      .upsert({ id: 1, ...req.body, updated_at: new Date().toISOString() })
      .select()
      .single()

    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ data })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
