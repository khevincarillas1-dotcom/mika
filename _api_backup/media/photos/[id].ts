import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../../_lib/supabaseAdmin'
import { requireAdmin } from '../../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query as { id: string }

  if (!requireAdmin(req)) return res.status(401).json({ error: 'Admin access required' })

  if (req.method === 'PUT') {
    const { data, error } = await supabaseAdmin
      .from('photos')
      .update(req.body)
      .eq('id', id)
      .select()
      .single()

    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ data })
  }

  if (req.method === 'DELETE') {
    // Get storage path first
    const { data: photo } = await supabaseAdmin.from('photos').select('storage_path').eq('id', id).single()
    if (photo?.storage_path) {
      await supabaseAdmin.storage.from('photos').remove([photo.storage_path])
    }

    const { error } = await supabaseAdmin.from('photos').delete().eq('id', id)
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ success: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
