import type { VercelRequest, VercelResponse } from '@vercel/node'
import { supabaseAdmin } from '../_lib/supabaseAdmin'
import { requireSession, requireAdmin } from '../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!requireSession(req)) return res.status(401).json({ error: 'Unauthorized' })

    const { data, error } = await supabaseAdmin
      .from('photos')
      .select('*')
      .order('display_order', { ascending: true })

    if (error) return res.status(500).json({ error: error.message })

    // Generate signed URLs for each photo
    const photosWithUrls = await Promise.all(
      (data || []).map(async (photo) => {
        if (!photo.storage_path) return photo
        const { data: urlData } = await supabaseAdmin.storage
          .from('photos')
          .createSignedUrl(photo.storage_path, 3600)
        return { ...photo, public_url: urlData?.signedUrl }
      })
    )

    return res.status(200).json({ data: photosWithUrls })
  }

  if (req.method === 'POST') {
    if (!requireAdmin(req)) return res.status(401).json({ error: 'Admin access required' })

    // For Vercel, file uploads need to be handled differently
    // This is a simplified version — in production use formidable or multer
    return res.status(200).json({ message: 'Use Supabase storage client directly for uploads' })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
