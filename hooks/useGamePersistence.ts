/**
 * Hook for managing game state persistence
 * Handles auto-save and loading game state from the server
 */

import { useEffect, useCallback, useRef, useState, useMemo } from "react"
import { useDevice } from "@/context/deviceContext"
import { useCreature } from "@/context/creatureContext"
import { useDayCycle } from "@/context/dayCycleContext"
import type { GameState } from "@/types/authTypes"

const AUTO_SAVE_INTERVAL = 30000 // Save every 30 seconds
const DEBOUNCE_DELAY = 500 // Debounce saves by 500ms

export const useGamePersistence = () => {
  const { deviceId, isReady } = useDevice()
  const { state: creatureState, dispatch: creatureDispatch } = useCreature()
  const { debugTime, setDebugTime } = useDayCycle()
  
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const autoSaveIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const isLoadingRef = useRef(false)
  const lastMeaningfulStateRef = useRef<string>("")
  const previousCreaturesSignatureRef = useRef<string>("")
  const hasLoadedRef = useRef(false)
  const lastDeviceIdRef = useRef<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Load game state on mount
  const loadGameState = useCallback(async () => {
    if (!isReady || !deviceId || isLoadingRef.current) {
      return
    }
    
    isLoadingRef.current = true
    setIsLoading(true)
    console.log("📦 Loading game state for device:", deviceId)
    
    try {
      const response = await fetch(`/api/game/load?deviceId=${encodeURIComponent(deviceId)}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
          "Pragma": "no-cache"
        }
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.gameState) {
          const gameState: GameState = data.gameState

          console.log("📥 Loaded game state:", {
            creatureCount: gameState.creatures?.length || 0,
            creatureDetails: gameState.creatures?.map((c: { id: string; firstName: string; creatureType: string; conversationHistory?: unknown[] }) => ({ 
              id: c.id, 
              name: c.firstName, 
              type: c.creatureType,
              conversationLength: c.conversationHistory?.length || 0 
            })),
            activeCreature: gameState.activeCreatureId,
          })

          // Clear existing creatures first to ensure clean restore
          console.log("🧹 Clearing existing creatures to restore saved state")
          creatureDispatch({ type: "CLEAR_ALL_CREATURES" })

          // Restore creatures
          if (gameState.creatures && gameState.creatures.length > 0) {
            gameState.creatures.forEach((creature) => {
              console.log(`  Adding creature: ${creature.firstName || creature.creatureType} (${creature.id})`)
              creatureDispatch({ type: "ADD_CREATURE", payload: creature })
            })
          } else {
            console.log("  No creatures to restore")
          }

          // Restore active creature
          if (gameState.activeCreatureId) {
            creatureDispatch({ 
              type: "SET_ACTIVE_CREATURE", 
              payload: gameState.activeCreatureId 
            })
          }

          // Restore debug time
          if (gameState.debugTime) {
            setDebugTime(new Date(gameState.debugTime))
          }

          hasLoadedRef.current = true
          lastDeviceIdRef.current = deviceId
          console.log("✅ Game loaded successfully")
        } else {
          console.log("ℹ️ No saved game found, starting fresh")
          hasLoadedRef.current = true
          lastDeviceIdRef.current = deviceId
        }
      }
    } catch (error) {
      console.error("Failed to load game:", error)
    } finally {
      isLoadingRef.current = false
      setIsLoading(false)
    }
  }, [isReady, deviceId, creatureDispatch, setDebugTime])

  // Save game state
  const saveGameState = useCallback(async () => {
    if (!deviceId) return

    try {
      const gameState = {
        deviceId,
        creatures: creatureState.creatures,
        activeCreatureId: creatureState.activeCreatureId,
        debugTime,
      }

      console.log("💾 Saving game state:", {
        creatureCount: gameState.creatures?.length,
        creatureDetails: gameState.creatures?.map((c: { id: string; firstName: string; creatureType: string; conversationHistory?: unknown[] }) => ({ 
          id: c.id, 
          name: c.firstName, 
          type: c.creatureType,
          conversationHistory: c.conversationHistory,
          historyLength: c.conversationHistory?.length || 0
        })),
        activeCreature: gameState.activeCreatureId,
      })

      const response = await fetch("/api/game/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(gameState),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          console.log("✅ Game saved successfully")
        }
      } else {
        console.error("❌ Save failed:", response.status, response.statusText)
      }
    } catch (error) {
      console.error("Failed to save game:", error)
    }
  }, [deviceId, creatureState.creatures, creatureState.activeCreatureId, debugTime])

  // Debounced save
  const debouncedSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveGameState()
    }, DEBOUNCE_DELAY)
  }, [saveGameState])

  // Load game state on mount or when deviceId changes
  useEffect(() => {
    if (isReady && deviceId) {
      const needsLoad = !hasLoadedRef.current || lastDeviceIdRef.current !== deviceId
      
      if (needsLoad) {
        const reason = !hasLoadedRef.current ? 'first load' : 'device changed'
        console.log(`🔄 Triggering load (reason: ${reason})`)
        loadGameState()
      } else {
        console.log(`⏭️ Already loaded for device ${deviceId}, skipping`)
      }
    }
  }, [isReady, deviceId, loadGameState])

  // Auto-save interval
  useEffect(() => {
    if (!deviceId) {
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current)
        autoSaveIntervalRef.current = null
      }
      return
    }

    autoSaveIntervalRef.current = setInterval(() => {
      saveGameState()
    }, AUTO_SAVE_INTERVAL)

    return () => {
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current)
      }
    }
  }, [deviceId, saveGameState])

  // Create a stable string representation of meaningful fields for comparison
  const creaturesSignature = JSON.stringify(
    creatureState.creatures.map(c => ({
      id: c.id,
      firstName: c.firstName,
      personality: c.personality,
      color: c.color,
      creatureType: c.creatureType,
      affection: c.relationship.affection,
      trust: c.relationship.trust,
      mood: c.relationship.mood,
      relationshipLevel: c.relationship.relationshipLevel,
      historyLength: c.conversationHistory?.length || 0,
      mode: c.mode,
    }))
  )

  // Check if creatures signature changed
  const creaturesChanged = creaturesSignature !== previousCreaturesSignatureRef.current
  if (creaturesChanged) {
    previousCreaturesSignatureRef.current = creaturesSignature
  }

  // Create a memoized version of meaningful state that only changes when important fields change
  const meaningfulState = useMemo(() => {
    return JSON.stringify({
      creatures: creatureState.creatures.map(creature => ({
        id: creature.id,
        creatureType: creature.creatureType,
        color: creature.color,
        firstName: creature.firstName,
        personality: creature.personality,
        capabilities: creature.capabilities,
        relationship: creature.relationship,
        conversationHistory: creature.conversationHistory,
        mode: creature.mode,
      })),
      activeCreatureId: creatureState.activeCreatureId,
    })
  }, [creaturesChanged, creaturesSignature, creatureState.activeCreatureId, creatureState.creatures])

  // Save on important state changes (debounced)
  useEffect(() => {
    if (!deviceId || creatureState.creatures.length === 0 || !hasLoadedRef.current) {
      return
    }

    // Only trigger save if meaningful state actually changed
    if (meaningfulState !== lastMeaningfulStateRef.current) {
      const prev = lastMeaningfulStateRef.current ? JSON.parse(lastMeaningfulStateRef.current) : null
      const curr = JSON.parse(meaningfulState)
      
      console.log("🔄 Meaningful state changed, triggering debounced save")
      console.log("  Changes detected in:", {
        creatures: prev?.creatures?.[0]?.firstName !== curr?.creatures?.[0]?.firstName ? "name changed" : "other",
        previousName: prev?.creatures?.[0]?.firstName,
        currentName: curr?.creatures?.[0]?.firstName,
      })
      
      lastMeaningfulStateRef.current = meaningfulState
      debouncedSave()
    }
  }, [deviceId, meaningfulState, debouncedSave, creatureState.creatures])

  // Save before page unload or when tab becomes hidden
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (deviceId && creatureState.creatures.length > 0) {
        console.log("💾 beforeunload: Saving game state")
        // Use sendBeacon for reliable save on page close
        const blob = new Blob([JSON.stringify({
          deviceId,
          creatures: creatureState.creatures,
          activeCreatureId: creatureState.activeCreatureId,
          debugTime,
        })], { type: 'application/json' })
        
        navigator.sendBeacon("/api/game/save", blob)
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && deviceId && creatureState.creatures.length > 0) {
        console.log("💾 visibilitychange: Saving game state")
        // Save when tab is hidden (more reliable than beforeunload)
        saveGameState()
      }
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    document.addEventListener("visibilitychange", handleVisibilityChange)
    
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [deviceId, creatureState.creatures, creatureState.activeCreatureId, debugTime, saveGameState])

  return {
    saveGameState,
    loadGameState,
    hasLoaded: hasLoadedRef.current,
    isLoading,
    saveNow: saveGameState, // Alias for immediate saves
  }
}
