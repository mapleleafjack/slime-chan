/**
 * API Route: GET /api/game/load?deviceId=xxx
 * Load game state for the given device ID
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import type { GameStateResponse } from '@/types/authTypes'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const deviceId = searchParams.get('deviceId')

    if (!deviceId) {
      return NextResponse.json<GameStateResponse>(
        { success: false, message: 'Device ID is required' },
        { status: 400 }
      )
    }

    const gameState = await db.loadGameState(deviceId)

    if (!gameState) {
      console.log('ℹ️ No saved game found for device:', deviceId)
      return NextResponse.json<GameStateResponse>(
        {
          success: true,
          message: 'No saved game found',
          gameState: undefined,
        },
        {
          headers: {
            'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          }
        }
      )
    }

    console.log('📥 Loading from database:', {
      deviceId,
      creatureCount: gameState.creatures?.length || 0,
      creatureDetails: gameState.creatures?.map((c: { id: string; firstName: string; creatureType: string; conversationHistory?: unknown[] }) => ({
        id: c.id,
        name: c.firstName,
        type: c.creatureType,
        conversationLength: c.conversationHistory?.length || 0,
      })),
    })

    return NextResponse.json<GameStateResponse>(
      {
        success: true,
        message: 'Game loaded successfully',
        gameState,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        }
      }
    )
  } catch (error) {
    console.error('Load game error:', error)
    return NextResponse.json<GameStateResponse>(
      { success: false, message: 'Failed to load game' },
      { status: 500 }
    )
  }
}
