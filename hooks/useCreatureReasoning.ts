"use client"

import { useCallback, useEffect, useRef } from "react"
import { useCreature } from "@/context/creatureContext"
import { useAIConfig } from "@/context/aiConfigContext"
import {
  analyzeRelationshipPatterns,
  analyzeSocialDynamics,
  analyzeMemories,
  analyzePersonalityEvolution,
  planAutonomousInteraction,
  type RelationshipInsight,
  type SocialDynamicsAnalysis,
  type MemoryInsight,
} from "@/utils/aiReasoningService"

/**
 * Hook for advanced AI reasoning capabilities using DeepSeek Reasoner
 * 
 * This provides strategic, thoughtful analysis for:
 * - Relationship pattern analysis
 * - Multi-creature social dynamics
 * - Memory extraction and continuity
 * - Personality evolution planning
 * - Smart autonomous interaction timing
 * 
 * Use this for complex decisions that benefit from deeper thinking.
 */
export const useCreatureReasoning = (creatureId: string) => {
  const { state } = useCreature()
  const creature = state.creatures.find((c) => c.id === creatureId)
  const { config, isConfigured } = useAIConfig()
  
  const lastAnalysisRef = useRef<number>(0)
  const ANALYSIS_COOLDOWN = 5 * 60 * 1000 // 5 minutes between deep analyses

  /**
   * Analyze relationship patterns and get strategic insights
   * Use this periodically (e.g., every 10-20 interactions) to understand the relationship better
   */
  const analyzeRelationship = useCallback(async (): Promise<RelationshipInsight | null> => {
    if (!creature || !isConfigured) return null
    
    const now = Date.now()
    if (now - lastAnalysisRef.current < ANALYSIS_COOLDOWN) {
      console.log("⏳ Relationship analysis on cooldown")
      return null
    }
    
    console.log("🧠 Running deep relationship analysis...")
    lastAnalysisRef.current = now
    
    const insight = await analyzeRelationshipPatterns(
      config,
      creature,
      creature.conversationHistory
    )
    
    if (insight) {
      console.log("✅ Relationship Insight:", insight)
      // You could store this in context or local storage for future reference
    }
    
    return insight
  }, [creature, config, isConfigured])

  /**
   * Analyze social dynamics between all creatures
   * Use this when you have multiple creatures to understand group interactions
   */
  const analyzeSocial = useCallback(async (): Promise<SocialDynamicsAnalysis | null> => {
    if (!isConfigured || state.creatures.length < 2) return null
    
    console.log("🧠 Running social dynamics analysis...")
    
    const analysis = await analyzeSocialDynamics(config, state.creatures)
    
    if (analysis) {
      console.log("✅ Social Dynamics:", analysis)
    }
    
    return analysis
  }, [state.creatures, config, isConfigured])

  /**
   * Extract and analyze important memories from conversation history
   * Use this to create a "memory bank" for more personalized future interactions
   */
  const analyzeConversationMemories = useCallback(async (): Promise<MemoryInsight | null> => {
    if (!creature || !isConfigured) return null
    
    console.log("🧠 Analyzing conversation memories...")
    
    const memories = await analyzeMemories(
      config,
      creature,
      creature.conversationHistory
    )
    
    if (memories) {
      console.log("✅ Key Memories:", memories)
      // Store these memories in context or database for future reference
    }
    
    return memories
  }, [creature, config, isConfigured])

  /**
   * Plan whether creature should initiate autonomous interaction
   * Use this to make smarter decisions about when creatures should talk on their own
   */
  const shouldInitiateInteraction = useCallback(async (
    recentUserActivity: string = "active in app"
  ): Promise<{ shouldInitiate: boolean; approach?: string; reason?: string }> => {
    if (!creature || !isConfigured) {
      return { shouldInitiate: false }
    }
    
    const timeSinceLastInteraction = Date.now() - creature.lastInteraction
    
    const plan = await planAutonomousInteraction(
      config,
      creature,
      timeSinceLastInteraction,
      recentUserActivity
    )
    
    if (plan) {
      console.log("🧠 Interaction Plan:", plan)
      return plan
    }
    
    // Fallback to simple logic if reasoning fails
    const hoursSince = timeSinceLastInteraction / (1000 * 60 * 60)
    return {
      shouldInitiate: hoursSince > 2 && hoursSince < 24,
      approach: "casual",
      reason: "Simple time-based check",
    }
  }, [creature, config, isConfigured])

  /**
   * Trigger relationship analysis after significant milestones
   */
  useEffect(() => {
    if (!creature || !isConfigured) return
    
    const { totalInteractions, relationshipLevel } = creature.relationship
    
    // Run analysis at relationship milestones
    const shouldAnalyze = 
      totalInteractions % 20 === 0 || // Every 20 interactions
      (totalInteractions > 50 && totalInteractions % 50 === 0) // Every 50 after 50
    
    if (shouldAnalyze) {
      analyzeRelationship()
    }
  }, [creature?.relationship.totalInteractions, analyzeRelationship, creature, isConfigured])

  return {
    analyzeRelationship,
    analyzeSocial,
    analyzeConversationMemories,
    shouldInitiateInteraction,
  }
}
