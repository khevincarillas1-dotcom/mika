import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../_lib/supabaseAdmin'
import { requireSession } from '../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!requireSession(req)) return res.status(401).json({ error: 'Unauthorized' })

    const { data, error } = await supabaseAdmin
      .from('videos')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) return res.status(500).json({ error: error.message })

    const videosWithUrls = await Promise.all(
      (data || []).map(async (video) => {
        if (!video.storage_path) return video
        const { data: urlData } = await supabaseAdmin.storage
          .from('videos')
          .createSignedUrl(video.storage_path, 7200)
        const { data: thumbData } = video.thumbnail_path
          ? await supabaseAdmin.storage.from('videos').createSignedUrl(video.thumbnail_path, 7200)
          : { data: null }
        return {
          ...video,
          public_url: urlData?.signedUrl,
          thumbnail_url: thumbData?.signedUrl,
        }
      })
    )

    return res.status(200).json({ data: videosWithUrls })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
