import type { VercelRequest, VercelResponse } from '@vercel/node'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '../_lib/supabaseAdmin'
import { signAdminToken } from '../_lib/auth'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { username, password } = req.body as { username?: string; password?: string }

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' })
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('admin_users')
      .select('id, username, password_hash')
      .eq('username', username)
      .single()

    if (error || !data) {
      // Constant-time fake compare to prevent timing attacks
      await bcrypt.compare(password, '$2b$10$fakehashfortimingnnnnnnnnnnnnnnnnnnnnnnn')
      return res.status(401).json({ success: false, error: 'Invalid credentials' })
    }

    const isValid = await bcrypt.compare(password, data.password_hash)
    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' })
    }

    const token = signAdminToken()
    return res.status(200).json({ success: true, token })
  } catch (err) {
    console.error('Admin login error:', err)
    return res.status(500).json({ error: 'Server error' })
  }
}
