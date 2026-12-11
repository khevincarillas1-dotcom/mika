// Scene types
export type SceneId =
  | 'entrance'
  | 'flower-garden'
  | 'love-letter'
  | 'photo-memories'
  | 'video-compilation'
  | 'timeline'
  | 'final-surprise';

export interface SceneConfig {
  id: SceneId;
  title: string;
  index: number;
}

export const SCENES: SceneConfig[] = [
  { id: 'entrance', title: 'Entrance', index: 0 },
  { id: 'flower-garden', title: 'Flower Garden', index: 1 },
  { id: 'love-letter', title: 'Love Letter', index: 2 },
  { id: 'photo-memories', title: 'Photo Memories', index: 3 },
  { id: 'video-compilation', title: 'Our Videos', index: 4 },
  { id: 'timeline', title: 'Our Story', index: 5 },
  { id: 'final-surprise', title: 'Final Surprise', index: 6 },
];

// Auth
export interface AuthState {
  isAuthenticated: boolean;
  sessionToken: string | null;
}

// Settings
export interface WebsiteSettings {
  id: string;
  website_title: string;
  girlfriend_name: string;
  my_name: string;
  relationship_start_date: string;
  monthsary_date: string;
  theme_primary_color: string;
  theme_secondary_color: string;
  created_at: string;
  updated_at: string;
}

// Love Letter
export interface LoveLetter {
  id: string;
  title: string;
  content: string;
  signature: string;
  secret_message: string;
  created_at: string;
  updated_at: string;
}

// Photo
export interface Photo {
  id: string;
  title: string;
  caption: string;
  memory_date: string;
  storage_path: string;
  public_url?: string;
  display_order: number;
  created_at: string;
}

// Video
export interface Video {
  id: string;
  title: string;
  description: string;
  storage_path: string;
  thumbnail_path: string;
  public_url?: string;
  thumbnail_url?: string;
  display_order: number;
  created_at: string;
}

// Music
export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  storage_path: string;
  public_url?: string;
  is_default: boolean;
  display_order: number;
  created_at: string;
}

// Timeline
export interface TimelineMilestone {
  id: string;
  title: string;
  description: string;
  milestone_date: string;
  category: 'first-meeting' | 'first-date' | 'official' | 'special' | 'monthsary';
  photo_path?: string;
  photo_url?: string;
  display_order: number;
  created_at: string;
}

// Surprise
export interface SurpriseSettings {
  id: string;
  final_message: string;
  enable_confetti: boolean;
  enable_fireworks: boolean;
  enable_heart_rain: boolean;
  created_at: string;
  updated_at: string;
}

// Secret Message
export interface SecretMessage {
  id: string;
  message: string;
  trigger_location: string;
  is_active: boolean;
  created_at: string;
}

// Admin
export interface AdminUser {
  id: string;
  username: string;
  created_at: string;
}

// API responses
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PinVerifyResponse {
  success: boolean;
  token?: string;
  error?: string;
}
