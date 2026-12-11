import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireSession } from '../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const valid = requireSession(req)
  return res.status(200).json({ valid })
}
