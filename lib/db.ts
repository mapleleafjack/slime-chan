/**
 * Database utilities for Vercel Postgres
 * 
 * Setup instructions:
 * 1. Install packages: npm install @vercel/postgres
 * 2. Add Vercel Postgres to your project in Vercel dashboard
 * 3. Pull environment variables: vercel env pull .env.local
 * 4. Run the schema: node -e "require('./lib/setup-db.js')"
 */

import { sql } from '@vercel/postgres'
import type { GameState } from '@/types/authTypes'

/**
 * Game state persistence keyed by anonymous device ID
 */
export const db = {
  async saveGameState(gameState: GameState): Promise<void> {
    const { deviceId, creatures, activeCreatureId, debugTime, version } = gameState
    const now = Date.now()
    
    // Convert debugTime to ISO string or null for Postgres
    const debugTimeValue = debugTime ? new Date(debugTime).toISOString() : null
    
    await sql`
      INSERT INTO game_state (device_id, creatures, active_creature_id, debug_time, last_saved, version)
      VALUES (
        ${deviceId},
        ${JSON.stringify(creatures)}::jsonb,
        ${activeCreatureId},
        ${debugTimeValue},
        ${now},
        ${version}
      )
      ON CONFLICT (device_id)
      DO UPDATE SET
        creatures = ${JSON.stringify(creatures)}::jsonb,
        active_creature_id = ${activeCreatureId},
        debug_time = ${debugTimeValue},
        last_saved = ${now},
        version = ${version}
    `
  },

  async loadGameState(deviceId: string): Promise<GameState | null> {
    const result = await sql`
      SELECT creatures, active_creature_id, debug_time, last_saved, version
      FROM game_state
      WHERE device_id = ${deviceId}
    `
    
    if (result.rows.length === 0) return null
    
    const row = result.rows[0]
    return {
      deviceId,
      creatures: row.creatures as GameState['creatures'],
      activeCreatureId: row.active_creature_id,
      debugTime: row.debug_time ? new Date(row.debug_time) : null,
      lastSaved: row.last_saved,
      version: row.version,
    }
  },

  async deleteGameState(deviceId: string): Promise<void> {
    await sql`
      DELETE FROM game_state
      WHERE device_id = ${deviceId}
    `
  },
}
