-- ============================================================
-- Our Little Universe — Full Database Schema
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Admin Users ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PIN Settings ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pin_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  pin_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- ─── Website Settings ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS website_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  website_title TEXT DEFAULT 'Our Little Universe',
  girlfriend_name TEXT DEFAULT '',
  my_name TEXT DEFAULT '',
  relationship_start_date DATE,
  monthsary_date DATE,
  theme_primary_color TEXT DEFAULT '#6B1B2A',
  theme_secondary_color TEXT DEFAULT '#E8718A',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- ─── Love Letters ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS love_letters (
  id INTEGER PRIMARY KEY DEFAULT 1,
  title TEXT DEFAULT 'A Letter For You',
  content TEXT DEFAULT '',
  signature TEXT DEFAULT 'Forever yours',
  secret_message TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- ─── Photos ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL DEFAULT '',
  caption TEXT DEFAULT '',
  memory_date DATE,
  storage_path TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_photos_order ON photos(display_order);

-- ─── Videos ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL DEFAULT '',
  description TEXT DEFAULT '',
  storage_path TEXT NOT NULL,
  thumbnail_path TEXT DEFAULT '',
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_videos_order ON videos(display_order);

-- ─── Music Tracks ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS music_tracks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL DEFAULT '',
  artist TEXT DEFAULT '',
  storage_path TEXT NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Relationship Timeline ────────────────────────────────
CREATE TABLE IF NOT EXISTS relationship_timeline (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  milestone_date DATE NOT NULL,
  category TEXT DEFAULT 'special' CHECK (category IN ('first-meeting','first-date','official','special','monthsary')),
  photo_path TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_timeline_order ON relationship_timeline(display_order);
CREATE INDEX IF NOT EXISTS idx_timeline_date ON relationship_timeline(milestone_date);

-- ─── Secret Messages ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS secret_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message TEXT NOT NULL,
  trigger_location TEXT DEFAULT 'letter',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Surprise Settings ────────────────────────────────────
CREATE TABLE IF NOT EXISTS surprise_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  final_message TEXT DEFAULT 'Through every season, every moment, and every lifetime, I would still choose you.',
  enable_confetti BOOLEAN DEFAULT TRUE,
  enable_fireworks BOOLEAN DEFAULT FALSE,
  enable_heart_rain BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

-- ============================================================
-- Row Level Security
-- ============================================================

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE love_letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE music_tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationship_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE secret_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE surprise_settings ENABLE ROW LEVEL SECURITY;

-- All tables: no direct client access — all reads/writes go through service role in API
-- Public anon role gets NO access
CREATE POLICY "No anon access to admin_users" ON admin_users FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to pin_settings" ON pin_settings FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to website_settings" ON website_settings FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to love_letters" ON love_letters FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to photos" ON photos FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to videos" ON videos FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to music_tracks" ON music_tracks FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to relationship_timeline" ON relationship_timeline FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to secret_messages" ON secret_messages FOR ALL TO anon USING (false);
CREATE POLICY "No anon access to surprise_settings" ON surprise_settings FOR ALL TO anon USING (false);

-- ============================================================
-- Storage Buckets (run these in Supabase Dashboard or via CLI)
-- ============================================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('photos', 'photos', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('videos', 'videos', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('music', 'music', false);

-- ============================================================
-- Seed: Insert default admin (password: admin123 — CHANGE THIS)
-- password hash for 'admin123': $2b$12$placeholder — replace with actual hash
-- Run this after generating a bcrypt hash of your chosen password
-- ============================================================
-- INSERT INTO admin_users (username, password_hash)
-- VALUES ('admin', '$2b$12$YOUR_BCRYPT_HASH_HERE');

-- Seed: Default PIN (0000) — CHANGE THIS IMMEDIATELY
-- Hash for '0000': run bcrypt.hash('0000', 12) in Node.js
-- INSERT INTO pin_settings (id, pin_hash)
-- VALUES (1, '$2b$12$YOUR_PIN_HASH_HERE');

-- Seed: Default settings
INSERT INTO website_settings (id, website_title) VALUES (1, 'Our Little Universe')
ON CONFLICT (id) DO NOTHING;

INSERT INTO love_letters (id, title, content, signature)
VALUES (1, 'A Letter For You', '', 'Forever yours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO surprise_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;
