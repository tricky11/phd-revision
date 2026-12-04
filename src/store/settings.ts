import { create } from 'zustand'

interface SettingsState {
  confidenceOn: boolean
  setConfidenceOn: (v: boolean) => void
}

/** Replaced by the persisted store in M3. */
export const useSettings = create<SettingsState>((set) => ({
  confidenceOn: true,
  setConfidenceOn: (v) => set({ confidenceOn: v }),
}))
