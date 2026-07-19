/**
 * API Route: POST /api/game/save
 * Save game state for the given device ID
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import type { GameState, GameStateResponse } from '@/types/authTypes'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { deviceId } = body

    if (!deviceId || typeof deviceId !== 'string') {
      return NextResponse.json<GameStateResponse>(
        { success: false, message: 'Device ID is required' },
        { status: 400 }
      )
    }

    const gameState: GameState = {
      deviceId,
      creatures: body.creatures || [],
      activeCreatureId: body.activeCreatureId || null,
      debugTime: body.debugTime || null,
      lastSaved: Date.now(),
      version: '1.0',
    }

    console.log('💾 Saving to database:', {
      deviceId,
      creatureCount: gameState.creatures.length,
      creatureDetails: gameState.creatures.map((c: { id: string; firstName: string; creatureType: string; conversationHistory?: unknown[] }) => ({
        id: c.id,
        name: c.firstName,
        type: c.creatureType,
        conversationLength: c.conversationHistory?.length || 0,
      })),
    })

    await db.saveGameState(gameState)

    return NextResponse.json<GameStateResponse>({
      success: true,
      message: 'Game saved successfully',
      gameState,
    })
  } catch (error) {
    console.error('Save game error:', error)
    return NextResponse.json<GameStateResponse>(
      { success: false, message: 'Failed to save game' },
      { status: 500 }
    )
  }
}
