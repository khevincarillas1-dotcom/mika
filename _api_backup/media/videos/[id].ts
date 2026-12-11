import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../../_lib/supabaseAdmin'
import { requireAdmin } from '../../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query as { id: string }
  if (!requireAdmin(req)) return res.status(401).json({ error: 'Admin access required' })

  if (req.method === 'PUT') {
    const { data, error } = await supabaseAdmin.from('videos').update(req.body).eq('id', id).select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ data })
  }

  if (req.method === 'DELETE') {
    const { data: video } = await supabaseAdmin.from('videos').select('storage_path, thumbnail_path').eq('id', id).single()
    const paths = [video?.storage_path, video?.thumbnail_path].filter(Boolean) as string[]
    if (paths.length) await supabaseAdmin.storage.from('videos').remove(paths)

    const { error } = await supabaseAdmin.from('videos').delete().eq('id', id)
    if (error) return res.status(500).json({ error: error.message })
    return res.status(200).json({ success: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
