import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── Game Store ───────────────────────────────────────────────────────────────
// Replaces: gameState object, saveToLocalStorage, loadFromLocalStorage,
//           resetGame, exportSave, importSave, and all manual flag wrangling.
//
// Zustand + persist handles localStorage automatically.
// Access anywhere with: import { useGameStore } from '../store/gameStore'
// ─────────────────────────────────────────────────────────────────────────────

export const useGameStore = create(
  persist(
    (set, get) => ({

      // ── State ──────────────────────────────────────────────────────────────
      visitedLocations: [],      // Array (Set serialises poorly in JSON)
      lockedLocations:  [],      // Locations the player cannot revisit
      letters:          [],      // ['A', 'B', 'C'] as found
      leadsCount:       0,
      flags:            {},      // Arbitrary boolean/string flags from locations.json
      currentLocation:  null,    // Address string of where the player is now

      // ── Location Actions ───────────────────────────────────────────────────

      visitLocation: (address) => {
        const { visitedLocations, lockedLocations, leadsCount } = get()

        if (lockedLocations.includes(address)) return   // blocked

        const alreadyVisited = visitedLocations.includes(address)

        set({
          currentLocation: address,
          visitedLocations: alreadyVisited
            ? visitedLocations
            : [...visitedLocations, address],
          // Only increment leads if this is a fresh visit
          leadsCount: alreadyVisited ? leadsCount : leadsCount + 1,
        })
      },

      lockLocation: (address) =>
        set(s => ({
          lockedLocations: s.lockedLocations.includes(address)
            ? s.lockedLocations
            : [...s.lockedLocations, address],
        })),

      // ── Flag Actions ───────────────────────────────────────────────────────

      setFlag: (key, value = true) =>
        set(s => ({ flags: { ...s.flags, [key]: value } })),

      getFlag: (key) => get().flags[key],

      // ── Letter Actions ─────────────────────────────────────────────────────

      addLetter: (letter) =>
        set(s => ({
          letters: s.letters.includes(letter)
            ? s.letters
            : [...s.letters, letter],
        })),

      // ── Reset ──────────────────────────────────────────────────────────────

      resetGame: () =>
        set({
          visitedLocations: [],
          lockedLocations:  [],
          letters:          [],
          leadsCount:       0,
          flags:            {},
          currentLocation:  null,
        }),

      // ── Export / Import ────────────────────────────────────────────────────

      exportSave: () => {
        const state = get()
        const saveData = {
          visitedLocations: state.visitedLocations,
          lockedLocations:  state.lockedLocations,
          letters:          state.letters,
          leadsCount:       state.leadsCount,
          flags:            state.flags,
          currentLocation:  state.currentLocation,
        }
        const blob = new Blob([JSON.stringify(saveData, null, 2)], { type: 'application/json' })
        const url  = URL.createObjectURL(blob)
        const a    = document.createElement('a')
        a.href     = url
        a.download = `SHCD_Save_${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      },

      importSave: (jsonString) => {
        try {
          const parsed = JSON.parse(jsonString)
          // Validate it looks like a real save
          if (!parsed.flags || !Array.isArray(parsed.visitedLocations)) {
            return { ok: false, message: 'Invalid save file structure.' }
          }
          set({
            visitedLocations: parsed.visitedLocations || [],
            lockedLocations:  parsed.lockedLocations  || [],
            letters:          parsed.letters          || [],
            leadsCount:       parsed.leadsCount       || 0,
            flags:            parsed.flags            || {},
            currentLocation:  parsed.currentLocation  || null,
          })
          return { ok: true, message: 'Case file loaded successfully!' }
        } catch {
          return { ok: false, message: 'Could not parse save file — it may be corrupted.' }
        }
      },
    }),

    // ── Persist config ─────────────────────────────────────────────────────
    {
      name:    'shcd_save',           // localStorage key (matches your old key)
      version: 1,                     // bump this to wipe old saves on schema change
    }
  )
)

// ─── Shared game data (locations + case intro) ────────────────────────────────
// Loaded once in App.jsx and stored here so any component can read it
// without prop-drilling or redundant fetches.

export const useGameDataStore = create((set) => ({
  locations:  {},     // { "28 WC": { name, text, actions, ... }, ... }
  caseData:   {},     // caseIntro.json contents

  loadGameData: async () => {
    try {
      const [locRes, caseRes] = await Promise.all([
        fetch('/json/locations.json'),
        fetch('/json/caseIntro.json'),
      ])
      if (!locRes.ok || !caseRes.ok) throw new Error('Fetch failed')

      const locations = await locRes.json()
      const caseData  = await caseRes.json()

      set({ locations, caseData })
      return true
    } catch (err) {
      console.error('Failed to load game data:', err)
      return false
    }
  },
}))