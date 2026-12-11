import jwt from 'jsonwebtoken'
import type { IncomingMessage } from 'http'

const JWT_SECRET = process.env.JWT_SECRET || 'olu-dev-secret-change-in-production'
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'olu-admin-secret-change-in-production'

export function signSessionToken(payload: object = {}): string {
  return jwt.sign({ ...payload, type: 'session' }, JWT_SECRET, { expiresIn: '7d' })
}

export function verifySessionToken(token: string): boolean {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { type: string }
    return decoded.type === 'session'
  } catch {
    return false
  }
}

export function signAdminToken(): string {
  return jwt.sign({ type: 'admin' }, ADMIN_JWT_SECRET, { expiresIn: '8h' })
}

export function verifyAdminToken(token: string): boolean {
  try {
    const decoded = jwt.verify(token, ADMIN_JWT_SECRET) as { type: string }
    return decoded.type === 'admin'
  } catch {
    return false
  }
}

export function extractBearerToken(req: IncomingMessage): string | null {
  const auth = (req as IncomingMessage & { headers: Record<string, string> }).headers['authorization']
  if (!auth) return null
  const [scheme, token] = auth.split(' ')
  if (scheme !== 'Bearer' || !token) return null
  return token
}

export function requireSession(req: IncomingMessage): boolean {
  const token = extractBearerToken(req)
  if (!token) return false
  return verifySessionToken(token)
}

export function requireAdmin(req: IncomingMessage): boolean {
  const token = extractBearerToken(req)
  if (!token) return false
  return verifyAdminToken(token)
}
