import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../_lib/supabaseAdmin'
import { requireSession } from '../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!requireSession(req)) return res.status(401).json({ error: 'Unauthorized' })

    const { data, error } = await supabaseAdmin
      .from('music_tracks')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) return res.status(500).json({ error: error.message })

    const tracksWithUrls = await Promise.all(
      (data || []).map(async (track) => {
        if (!track.storage_path) return track
        const { data: urlData } = await supabaseAdmin.storage
          .from('music')
          .createSignedUrl(track.storage_path, 7200)
        return { ...track, public_url: urlData?.signedUrl }
      })
    )

    return res.status(200).json({ data: tracksWithUrls })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
