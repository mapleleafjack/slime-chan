/**
 * Game state and persistence types for the Slime-chan game
 */

import type { CreatureData } from "./creatureTypes"

// Game state to persist (keyed by anonymous device ID)
export type GameState = {
  deviceId: string
  creatures: CreatureData[]
  activeCreatureId: string | null
  debugTime: Date | null
  lastSaved: number
  version: string // For future migration compatibility
}

export type GameStateResponse = {
  success: boolean
  message?: string
  gameState?: GameState
}
