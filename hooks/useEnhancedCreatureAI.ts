"use client"

import { useEffect, useCallback, useRef, useState } from "react"
import { useCreature } from "@/context/creatureContext"
import { useAIConfig } from "@/context/aiConfigContext"
import { 
  analyzeRelationshipPatterns, 
  analyzeMemories,
  planAutonomousInteraction,
  suggestRelationshipActions,
  type RelationshipInsight,
  type MemoryInsight
} from "@/utils/aiReasoningService"

/**
 * Enhanced AI Hook with Reasoning Integration
 * 
 * This demonstrates how to integrate deep reasoning into your existing game
 * without disrupting the user experience. It runs reasoning tasks in the background
 * and uses insights to improve future interactions.
 */
export const useEnhancedCreatureAI = (creatureId: string) => {
  const { state, dispatch } = useCreature()
  const creature = state.creatures.find((c) => c.id === creatureId)
  const { config, isConfigured } = useAIConfig()
  
  // Store insights in memory for quick access
  const [relationshipInsight, setRelationshipInsight] = useState<RelationshipInsight | null>(null)
  const [memoryInsights, setMemoryInsights] = useState<MemoryInsight | null>(null)
  const [suggestedActions, setSuggestedActions] = useState<string[]>([])
  
  const lastDeepAnalysisRef = useRef<number>(0)
  const DEEP_ANALYSIS_INTERVAL = 20 // Run deep analysis every 20 interactions

  /**
   * Background task: Run deep relationship analysis periodically
   * This runs asynchronously and doesn't block user interactions
   */
  const runBackgroundAnalysis = useCallback(async () => {
    if (!creature || !isConfigured) return
    
    const { totalInteractions } = creature.relationship
    const now = Date.now()
    
    // Check if it's time for deep analysis
    const shouldAnalyze = 
      totalInteractions % DEEP_ANALYSIS_INTERVAL === 0 &&
      totalInteractions > 0 &&
      now - lastDeepAnalysisRef.current > 60000 // At least 1 minute between analyses
    
    if (!shouldAnalyze) return
    
    lastDeepAnalysisRef.current = now
    console.log("🧠 Running background AI reasoning analysis...")
    
    try {
      // Run relationship analysis
      const insight = await analyzeRelationshipPatterns(
        config,
        creature,
        creature.conversationHistory
      )
      
      if (insight) {
        setRelationshipInsight(insight)
        console.log("✅ Relationship Insight:", insight)
        
        // Store in localStorage for persistence
        localStorage.setItem(
          `relationship-insight-${creatureId}`,
          JSON.stringify({ data: insight, timestamp: now })
        )
      }
      
      // If we have enough conversation history, analyze memories
      if (creature.conversationHistory.length >= 10) {
        const memories = await analyzeMemories(
          config,
          creature,
          creature.conversationHistory
        )
        
        if (memories) {
          setMemoryInsights(memories)
          console.log("✅ Memory Insights:", memories)
          
          // Store in localStorage
          localStorage.setItem(
            `memory-insights-${creatureId}`,
            JSON.stringify({ data: memories, timestamp: now })
          )
        }
      }
      
      // Get suggested actions for next interaction
      if (creature.conversationHistory.length > 0) {
        const actions = await suggestRelationshipActions(
          config,
          creature,
          creature.conversationHistory
        )
        
        if (actions) {
          setSuggestedActions(actions)
          console.log("✅ Suggested Actions:", actions)
        }
      }
      
    } catch (error) {
      console.error("Background analysis failed:", error)
    }
  }, [creature, config, isConfigured, creatureId])

  /**
   * Load cached insights on mount
   */
  useEffect(() => {
    if (!creature) return
    
    // Load cached relationship insight
    const cachedInsight = localStorage.getItem(`relationship-insight-${creatureId}`)
    if (cachedInsight) {
      const parsed = JSON.parse(cachedInsight)
      // Use cached if less than 1 hour old
      if (Date.now() - parsed.timestamp < 3600000) {
        setRelationshipInsight(parsed.data)
      }
    }
    
    // Load cached memory insights
    const cachedMemories = localStorage.getItem(`memory-insights-${creatureId}`)
    if (cachedMemories) {
      const parsed = JSON.parse(cachedMemories)
      if (Date.now() - parsed.timestamp < 3600000) {
        setMemoryInsights(parsed.data)
      }
    }
  }, [creature, creatureId])

  /**
   * Trigger background analysis after interactions
   */
  useEffect(() => {
    if (!creature) return
    runBackgroundAnalysis()
  }, [creature?.relationship.totalInteractions, runBackgroundAnalysis, creature])

  /**
   * Smart autonomous interaction with reasoning
   * Decides if and how creature should initiate conversation
   */
  const checkSmartAutonomousInteraction = useCallback(async (): Promise<boolean> => {
    if (!creature || !isConfigured) return false
    
    const timeSinceLastInteraction = Date.now() - creature.lastInteraction
    const hoursSince = timeSinceLastInteraction / (1000 * 60 * 60)
    
    // Don't bother user too soon
    if (hoursSince < 2) return false
    
    // Use reasoning to decide if we should initiate
    try {
      const plan = await planAutonomousInteraction(
        config,
        creature,
        timeSinceLastInteraction,
        "User is viewing creature"
      )
      
      if (plan && plan.shouldInitiate) {
        console.log(`🧠 AI Reasoner suggests initiating with ${plan.approach} approach`)
        console.log(`Reason: ${plan.reason}`)
        
        // You could use plan.approach to influence the message tone
        // For example, pass it to generateAutonomousSpeech as context
        
        return true
      }
      
      return false
    } catch (error) {
      // Fallback to simple logic if reasoning fails
      return hoursSince > 4 && hoursSince < 24
    }
  }, [creature, config, isConfigured])

  /**
   * Get personalized system prompt enhancement using insights
   */
  const getEnhancedSystemPrompt = useCallback((): string => {
    if (!relationshipInsight && !memoryInsights) return ""
    
    let enhancement = "\n\n=== AI REASONING INSIGHTS ===\n"
    
    if (relationshipInsight) {
      enhancement += `\nUser Communication Style: ${relationshipInsight.userCommunicationStyle}`
      enhancement += `\nSuggested Approaches: ${relationshipInsight.suggestedApproaches.join(", ")}`
      enhancement += `\nRelationship Trajectory: ${relationshipInsight.relationshipTrajectory}`
    }
    
    if (memoryInsights) {
      enhancement += `\n\nKey Memories to Reference:`
      memoryInsights.keyMoments.slice(0, 3).forEach((memory) => {
        enhancement += `\n- ${memory.content} (${memory.significance})`
      })
      
      if (memoryInsights.userPreferences.length > 0) {
        enhancement += `\n\nUser Preferences: ${memoryInsights.userPreferences.join(", ")}`
      }
    }
    
    if (suggestedActions.length > 0) {
      enhancement += `\n\nSuggested Next Actions: ${suggestedActions.join("; ")}`
    }
    
    enhancement += "\n\nUse these insights naturally in your responses when relevant."
    
    return enhancement
  }, [relationshipInsight, memoryInsights, suggestedActions])

  /**
   * Get a natural callback to a past conversation
   */
  const getMemoryCallback = useCallback((): string | null => {
    if (!memoryInsights || memoryInsights.suggestedCallbacks.length === 0) {
      return null
    }
    
    // Randomly select one of the suggested callbacks
    const callbacks = memoryInsights.suggestedCallbacks
    return callbacks[Math.floor(Math.random() * callbacks.length)]
  }, [memoryInsights])

  return {
    // Insights available for use
    relationshipInsight,
    memoryInsights,
    suggestedActions,
    
    // Helper functions
    checkSmartAutonomousInteraction,
    getEnhancedSystemPrompt,
    getMemoryCallback,
    runBackgroundAnalysis, // Can be called manually if needed
  }
}

/**
 * Example usage in a component:
 * 
 * const MyCreatureComponent = ({ creatureId }) => {
 *   const {
 *     relationshipInsight,
 *     getEnhancedSystemPrompt,
 *     getMemoryCallback
 *   } = useEnhancedCreatureAI(creatureId)
 *   
 *   // Show insights in UI
 *   if (relationshipInsight) {
 *     console.log("User prefers:", relationshipInsight.suggestedApproaches)
 *   }
 *   
 *   // When generating AI response, enhance the system prompt:
 *   const systemPrompt = baseSystemPrompt + getEnhancedSystemPrompt()
 *   
 *   // Occasionally use memory callbacks in conversations:
 *   if (Math.random() < 0.2) {
 *     const callback = getMemoryCallback()
 *     if (callback) {
 *       // Inject callback into conversation
 *     }
 *   }
 * }
 */
