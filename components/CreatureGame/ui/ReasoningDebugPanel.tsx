"use client"

import { useState } from "react"
import { useCreature } from "@/context/creatureContext"
import { useCreatureReasoning } from "@/hooks/useCreatureReasoning"

interface ReasoningDebugPanelProps {
  creatureId: string
}

/**
 * Debug panel for testing advanced AI reasoning features
 * This demonstrates how to use the DeepSeek Reasoner (thinking mode)
 */
export const ReasoningDebugPanel: React.FC<ReasoningDebugPanelProps> = ({ creatureId }) => {
  const { state } = useCreature()
  const creature = state.creatures.find(c => c.id === creatureId)
  const {
    analyzeRelationship,
    analyzeSocial,
    analyzeConversationMemories,
    shouldInitiateInteraction,
  } = useCreatureReasoning(creatureId)

  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<any>(null)
  const [analysisType, setAnalysisType] = useState<string>("")

  if (!creature) return null

  const handleAnalyzeRelationship = async () => {
    setIsLoading(true)
    setAnalysisType("relationship")
    try {
      const result = await analyzeRelationship()
      setAnalysisResult(result)
    } catch (error) {
      console.error("Analysis failed:", error)
      setAnalysisResult({ error: "Analysis failed" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnalyzeSocial = async () => {
    setIsLoading(true)
    setAnalysisType("social")
    try {
      const result = await analyzeSocial()
      setAnalysisResult(result)
    } catch (error) {
      console.error("Analysis failed:", error)
      setAnalysisResult({ error: "Analysis failed" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnalyzeMemories = async () => {
    setIsLoading(true)
    setAnalysisType("memories")
    try {
      const result = await analyzeConversationMemories()
      setAnalysisResult(result)
    } catch (error) {
      console.error("Analysis failed:", error)
      setAnalysisResult({ error: "Analysis failed" })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCheckInteraction = async () => {
    setIsLoading(true)
    setAnalysisType("interaction")
    try {
      const result = await shouldInitiateInteraction("User is viewing creature")
      setAnalysisResult(result)
    } catch (error) {
      console.error("Analysis failed:", error)
      setAnalysisResult({ error: "Analysis failed" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg shadow-lg transition-colors font-bold"
        >
          🧠 AI Reasoning
        </button>
      )}

      {/* Debug Panel */}
      {isOpen && (
        <div className="bg-gray-900 text-white rounded-lg shadow-2xl p-6 w-[500px] max-h-[80vh] overflow-y-auto border-2 border-purple-500">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-purple-400">🧠 AI Reasoning Debug</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white text-2xl"
            >
              ×
            </button>
          </div>

          <div className="mb-4 p-3 bg-gray-800 rounded">
            <p className="text-sm text-gray-300">
              <strong>Creature:</strong> {creature.firstName || creature.creatureType}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Personality:</strong> {creature.personality}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Relationship:</strong> {creature.relationship.relationshipLevel}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Conversations:</strong> {creature.relationship.totalInteractions}
            </p>
          </div>

          <div className="space-y-2 mb-4">
            <h3 className="text-lg font-semibold text-purple-300 mb-2">
              DeepSeek Reasoner Actions
            </h3>
            
            <button
              onClick={handleAnalyzeRelationship}
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-4 py-2 rounded transition-colors text-left"
            >
              📊 Analyze Relationship Patterns
              <p className="text-xs text-gray-300 mt-1">
                Deep analysis of communication style & emotional patterns
              </p>
            </button>

            <button
              onClick={handleAnalyzeSocial}
              disabled={isLoading || state.creatures.length < 2}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-4 py-2 rounded transition-colors text-left"
            >
              👥 Analyze Social Dynamics
              <p className="text-xs text-gray-300 mt-1">
                Group interactions & multi-creature relationships
              </p>
            </button>

            <button
              onClick={handleAnalyzeMemories}
              disabled={isLoading || creature.conversationHistory.length < 5}
              className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 text-white px-4 py-2 rounded transition-colors text-left"
            >
              🧠 Extract Key Memories
              <p className="text-xs text-gray-300 mt-1">
                Identify significant moments & themes
              </p>
            </button>

            <button
              onClick={handleCheckInteraction}
              disabled={isLoading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white px-4 py-2 rounded transition-colors text-left"
            >
              ⏰ Check Interaction Timing
              <p className="text-xs text-gray-300 mt-1">
                Should creature initiate conversation now?
              </p>
            </button>
          </div>

          {/* Results Display */}
          {isLoading && (
            <div className="bg-yellow-900/30 border border-yellow-500 rounded p-4 mb-4">
              <p className="text-yellow-300">🤔 AI is reasoning deeply...</p>
              <p className="text-xs text-gray-400 mt-1">
                This uses deepseek-reasoner which shows its thinking process
              </p>
            </div>
          )}

          {analysisResult && !isLoading && (
            <div className="bg-gray-800 rounded p-4 border border-purple-500">
              <h4 className="font-bold text-purple-300 mb-2">
                {analysisType.charAt(0).toUpperCase() + analysisType.slice(1)} Analysis
              </h4>
              <pre className="text-xs text-gray-300 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(analysisResult, null, 2)}
              </pre>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-700">
            <p className="text-xs text-gray-400">
              💡 These features use <strong>deepseek-reasoner</strong> (thinking mode) 
              for complex strategic decisions vs. regular <strong>deepseek-chat</strong> 
              used for fast conversations.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
