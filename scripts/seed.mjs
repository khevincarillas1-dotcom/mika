/**
 * Seed script: Generate bcrypt hashes for initial PIN and admin password.
 * Run with: node scripts/seed.mjs
 *
 * Then insert the output hashes into Supabase via the SQL editor or migration.
 */
import bcrypt from 'bcryptjs'
import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

const envPath = new URL('../.env.local', import.meta.url).pathname
let envVars = {}
try {
  const content = readFileSync(envPath, 'utf8')
  content.split('\n').forEach(line => {
    const [key, ...rest] = line.split('=')
    if (key && rest.length) envVars[key.trim()] = rest.join('=').trim()
  })
} catch {
  console.log('No .env.local found — using env vars from process.env')
}

const SUPABASE_URL = envVars.SUPABASE_URL || process.env.SUPABASE_URL
const SUPABASE_SERVICE_KEY = envVars.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

const PIN = process.env.INITIAL_PIN || '0000'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin'

console.log('\n🔐 Our Little Universe — Seed Script\n')

const pinHash = await bcrypt.hash(PIN, 12)
const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 12)

console.log(`PIN hash for "${PIN}":`)
console.log(`  ${pinHash}\n`)

console.log(`Admin password hash for "${ADMIN_PASSWORD}":`)
console.log(`  ${adminHash}\n`)

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.log('⚠️  No Supabase credentials found. Add to .env.local to auto-seed.\n')
  console.log('SQL to run manually in Supabase:')
  console.log(`INSERT INTO pin_settings (id, pin_hash) VALUES (1, '${pinHash}') ON CONFLICT (id) DO UPDATE SET pin_hash = EXCLUDED.pin_hash;`)
  console.log(`INSERT INTO admin_users (username, password_hash) VALUES ('${ADMIN_USERNAME}', '${adminHash}') ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash;`)
  process.exit(0)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

// Seed PIN
const { error: pinErr } = await supabase
  .from('pin_settings')
  .upsert({ id: 1, pin_hash: pinHash })

if (pinErr) {
  console.error('Failed to seed PIN:', pinErr.message)
} else {
  console.log(`✅ PIN "${PIN}" seeded to database`)
}

// Seed admin user
const { error: adminErr } = await supabase
  .from('admin_users')
  .upsert({ username: ADMIN_USERNAME, password_hash: adminHash })

if (adminErr) {
  console.error('Failed to seed admin user:', adminErr.message)
} else {
  console.log(`✅ Admin user "${ADMIN_USERNAME}" seeded to database`)
}

console.log('\n⚠️  IMPORTANT: Change the default PIN and admin password before going live!\n')
