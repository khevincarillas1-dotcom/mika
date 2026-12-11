import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SceneId } from '@/types'

interface AppState {
  // Auth
  isAuthenticated: boolean
  sessionToken: string | null
  setAuthenticated: (token: string) => void
  clearAuth: () => void

  // Scene management
  currentScene: SceneId
  previousSceneId: SceneId | null
  isTransitioning: boolean
  sceneHistory: SceneId[]
  completedScenes: Set<SceneId>

  nextScene: () => void
  prevScene: () => void
  goToScene: (scene: SceneId) => void
  markSceneComplete: (scene: SceneId) => void
  setTransitioning: (val: boolean) => void
  restartJourney: () => void

  // Music
  musicPlaying: boolean
  musicMuted: boolean
  musicVolume: number
  currentTrackIndex: number
  setMusicPlaying: (val: boolean) => void
  setMusicMuted: (val: boolean) => void
  setMusicVolume: (val: number) => void
  setCurrentTrackIndex: (val: number) => void

  // Settings cache
  settings: Record<string, unknown> | null
  setSettings: (s: Record<string, unknown>) => void
}

const SCENE_ORDER: SceneId[] = [
  'entrance',
  'flower-garden',
  'love-letter',
  'photo-memories',
  'video-compilation',
  'timeline',
  'final-surprise',
]

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      isAuthenticated: false,
      sessionToken: null,
      setAuthenticated: (token) => {
        localStorage.setItem('olu_session', token)
        set({ isAuthenticated: true, sessionToken: token })
      },
      clearAuth: () => {
        localStorage.removeItem('olu_session')
        set({ isAuthenticated: false, sessionToken: null, currentScene: 'entrance', sceneHistory: [], completedScenes: new Set() })
      },

      // Scenes
      currentScene: 'entrance',
      previousSceneId: null,
      isTransitioning: false,
      sceneHistory: [],
      completedScenes: new Set(),

      nextScene: () => {
        const { currentScene, isTransitioning } = get()
        if (isTransitioning) return
        const idx = SCENE_ORDER.indexOf(currentScene)
        if (idx < SCENE_ORDER.length - 1) {
          const next = SCENE_ORDER[idx + 1]
          set((s) => ({
            isTransitioning: true,
            previousSceneId: currentScene,
            sceneHistory: [...s.sceneHistory, currentScene],
            currentScene: next,
          }))
          setTimeout(() => set({ isTransitioning: false }), 1000)
        }
      },

      prevScene: () => {
        const { sceneHistory, isTransitioning } = get()
        if (isTransitioning || sceneHistory.length === 0) return
        const prev = sceneHistory[sceneHistory.length - 1]
        set((s) => ({
          isTransitioning: true,
          currentScene: prev,
          previousSceneId: s.currentScene,
          sceneHistory: s.sceneHistory.slice(0, -1),
        }))
        setTimeout(() => set({ isTransitioning: false }), 1000)
      },

      goToScene: (scene) => {
        const { isTransitioning } = get()
        if (isTransitioning) return
        set((s) => ({
          isTransitioning: true,
          previousSceneId: s.currentScene,
          sceneHistory: [...s.sceneHistory, s.currentScene],
          currentScene: scene,
        }))
        setTimeout(() => set({ isTransitioning: false }), 1000)
      },

      markSceneComplete: (scene) => {
        set((s) => ({
          completedScenes: new Set([...s.completedScenes, scene]),
        }))
      },

      setTransitioning: (val) => set({ isTransitioning: val }),

      restartJourney: () => {
        set({
          currentScene: 'flower-garden',
          previousSceneId: null,
          sceneHistory: [],
          completedScenes: new Set(),
          isTransitioning: false,
        })
      },

      // Music
      musicPlaying: false,
      musicMuted: false,
      musicVolume: 0.6,
      currentTrackIndex: 0,
      setMusicPlaying: (val) => set({ musicPlaying: val }),
      setMusicMuted: (val) => set({ musicMuted: val }),
      setMusicVolume: (val) => set({ musicVolume: val }),
      setCurrentTrackIndex: (val) => set({ currentTrackIndex: val }),

      // Settings
      settings: null,
      setSettings: (s) => set({ settings: s }),
    }),
    {
      name: 'olu-store',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        sessionToken: state.sessionToken,
        currentScene: state.currentScene,
        sceneHistory: state.sceneHistory,
        musicVolume: state.musicVolume,
        musicMuted: state.musicMuted,
        currentTrackIndex: state.currentTrackIndex,
      }),
    }
  )
)
