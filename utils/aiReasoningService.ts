import type { AIConfig } from "@/context/aiConfigContext"
import type { CreatureData, Message } from "@/types/creatureTypes"
import { isSlime, isMushroom } from "@/types/creatureTypes"

/**
 * AI Reasoning Service - Uses DeepSeek V3.2-Exp Reasoner (thinking mode)
 * 
 * This service handles complex, strategic AI decisions that require deep reasoning:
 * - Relationship pattern analysis
 * - Complex emotional decisions
 * - Multi-creature social dynamics
 * - Long-term memory and continuity
 * - Personality evolution planning
 */

export interface ReasoningResponse {
  success: boolean
  reasoning?: string // The AI's thinking process (if available)
  conclusion: string
  suggestions?: string[]
  confidence?: number
  error?: string
}

export interface RelationshipInsight {
  userCommunicationStyle: string
  emotionalPatterns: string[]
  suggestedApproaches: string[]
  potentialConcerns: string[]
  relationshipTrajectory: string
}

export interface SocialDynamicsAnalysis {
  creatureRelationships: Array<{
    creature1: string
    creature2: string
    dynamic: string
    suggestedInteractions: string[]
  }>
  groupMood: string
  attentionBalance: string
  recommendations: string[]
}

export interface MemoryInsight {
  keyMoments: Array<{
    content: string
    significance: string
    emotionalWeight: number
  }>
  userPreferences: string[]
  conversationThemes: string[]
  suggestedCallbacks: string[]
}

export interface PersonalityEvolution {
  currentTraits: string[]
  experienceImpact: string
  suggestedChanges: string[]
  consistency: number // 0-100: how much to maintain current personality
  evolutionReason: string
}

/**
 * Call DeepSeek Reasoner API (thinking mode)
 */
const callReasoner = async (
  config: AIConfig,
  systemPrompt: string,
  userPrompt: string
): Promise<ReasoningResponse> => {
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-reasoner", // Use thinking mode for complex reasoning
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: userPrompt,
          },
        ],
        temperature: 0.7, // Lower temperature for more focused reasoning
        max_tokens: 2000, // Higher token limit for reasoning chains
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error?.message || `API error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content?.trim()
    const reasoning = data.choices?.[0]?.message?.reasoning_content // DeepSeek-specific reasoning field

    if (!content) {
      throw new Error("No response from reasoner")
    }

    // Try to parse as JSON for structured responses
    try {
      const parsed = JSON.parse(content)
      return {
        success: true,
        reasoning: reasoning || parsed.reasoning,
        conclusion: parsed.conclusion || content,
        suggestions: parsed.suggestions,
        confidence: parsed.confidence,
      }
    } catch {
      // If not JSON, return as plain conclusion
      return {
        success: true,
        reasoning: reasoning,
        conclusion: content,
      }
    }
  } catch (error) {
    console.error("AI Reasoner Error:", error)
    return {
      success: false,
      conclusion: "",
      error: error instanceof Error ? error.message : "Unknown error occurred",
    }
  }
}

/**
 * Analyze relationship patterns and provide strategic insights
 */
export const analyzeRelationshipPatterns = async (
  config: AIConfig,
  creature: CreatureData,
  conversationHistory: Message[]
): Promise<RelationshipInsight | null> => {
  const systemPrompt = `You are a relationship psychology expert analyzing interactions between a user and their AI companion creature.

Analyze the conversation patterns, emotional dynamics, and provide strategic insights for deepening the relationship.

Respond with JSON in this format:
{
  "userCommunicationStyle": "brief description of how the user communicates",
  "emotionalPatterns": ["pattern1", "pattern2", "pattern3"],
  "suggestedApproaches": ["approach1", "approach2", "approach3"],
  "potentialConcerns": ["concern1", "concern2"],
  "relationshipTrajectory": "where this relationship is heading"
}`

  const creatureName = creature.firstName || `${creature.creatureType}`
  const { affection, trust, relationshipLevel, totalInteractions } = creature.relationship
  
  // Get recent conversation context (last 20 messages)
  const recentHistory = conversationHistory.slice(-20)
  const conversationText = recentHistory
    .map(msg => `[${msg.role}]: ${msg.content}`)
    .join("\n")

  const userPrompt = `Analyze the relationship between the user and ${creatureName} (a ${creature.personality} ${creature.creatureType}).

Current Status:
- Relationship Level: ${relationshipLevel}
- Affection: ${affection}/100
- Trust: ${trust}/100
- Total Interactions: ${totalInteractions}

Recent Conversation:
${conversationText}

Provide deep insights into:
1. How the user prefers to communicate and express emotions
2. Recurring emotional patterns in their interactions
3. Specific approaches that would strengthen this bond
4. Any potential issues or concerns to address
5. The trajectory of this relationship`

  try {
    const response = await callReasoner(config, systemPrompt, userPrompt)
    
    if (response.success && response.conclusion) {
      const parsed = JSON.parse(response.conclusion)
      console.log("🧠 Relationship Analysis Reasoning:", response.reasoning)
      return parsed as RelationshipInsight
    }
    
    return null
  } catch (error) {
    console.error("Error analyzing relationship patterns:", error)
    return null
  }
}

/**
 * Analyze social dynamics between multiple creatures
 */
export const analyzeSocialDynamics = async (
  config: AIConfig,
  creatures: CreatureData[]
): Promise<SocialDynamicsAnalysis | null> => {
  if (creatures.length < 2) return null

  const systemPrompt = `You are a social dynamics expert analyzing interactions between multiple AI companion creatures.

Analyze the group dynamics, individual relationships, and provide recommendations for harmonious interactions.

Respond with JSON in this format:
{
  "creatureRelationships": [
    {
      "creature1": "name1",
      "creature2": "name2",
      "dynamic": "description of their relationship",
      "suggestedInteractions": ["interaction1", "interaction2"]
    }
  ],
  "groupMood": "overall group emotional state",
  "attentionBalance": "assessment of attention distribution",
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"]
}`

  const creatureInfo = creatures.map(c => ({
    name: c.firstName || c.creatureType,
    type: c.creatureType,
    personality: c.personality,
    affection: c.relationship.affection,
    trust: c.relationship.trust,
    mood: c.relationship.mood,
    relationshipLevel: c.relationship.relationshipLevel,
  }))

  const userPrompt = `Analyze the social dynamics between these creatures:

${JSON.stringify(creatureInfo, null, 2)}

Consider:
1. How should these creatures interact with each other?
2. Are there any jealousy or attention issues?
3. What group activities would work well?
4. How can they support each other emotionally?
5. What unique dynamics emerge from their personality combinations?`

  try {
    const response = await callReasoner(config, systemPrompt, userPrompt)
    
    if (response.success && response.conclusion) {
      const parsed = JSON.parse(response.conclusion)
      console.log("🧠 Social Dynamics Reasoning:", response.reasoning)
      return parsed as SocialDynamicsAnalysis
    }
    
    return null
  } catch (error) {
    console.error("Error analyzing social dynamics:", error)
    return null
  }
}

/**
 * Extract and analyze important memories from conversation history
 */
export const analyzeMemories = async (
  config: AIConfig,
  creature: CreatureData,
  conversationHistory: Message[]
): Promise<MemoryInsight | null> => {
  if (conversationHistory.length < 5) return null

  const systemPrompt = `You are a memory curator analyzing conversations to identify significant moments, patterns, and themes.

Identify key memories that should be preserved and referenced in future conversations.

Respond with JSON in this format:
{
  "keyMoments": [
    {
      "content": "what happened",
      "significance": "why it matters",
      "emotionalWeight": 80
    }
  ],
  "userPreferences": ["preference1", "preference2", "preference3"],
  "conversationThemes": ["theme1", "theme2", "theme3"],
  "suggestedCallbacks": ["natural way to reference moment 1", "natural way to reference moment 2"]
}`

  const creatureName = creature.firstName || creature.creatureType
  const conversationText = conversationHistory
    .map((msg, idx) => `[${idx}] ${msg.role}: ${msg.content}`)
    .join("\n")

  const userPrompt = `Analyze the conversation history between the user and ${creatureName}:

${conversationText}

Identify:
1. The most emotionally significant moments (max 5)
2. User's preferences, interests, and values
3. Recurring themes in conversations
4. Natural ways to callback to these moments in future chats

Rate emotional weight from 0-100 based on impact on the relationship.`

  try {
    const response = await callReasoner(config, systemPrompt, userPrompt)
    
    if (response.success && response.conclusion) {
      const parsed = JSON.parse(response.conclusion)
      console.log("🧠 Memory Analysis Reasoning:", response.reasoning)
      return parsed as MemoryInsight
    }
    
    return null
  } catch (error) {
    console.error("Error analyzing memories:", error)
    return null
  }
}

/**
 * Determine how personality should evolve based on experiences
 */
export const analyzePersonalityEvolution = async (
  config: AIConfig,
  creature: CreatureData,
  recentExperiences: string[]
): Promise<PersonalityEvolution | null> => {
  const systemPrompt = `You are a personality development expert analyzing how experiences shape character growth.

Determine how a creature's personality should naturally evolve while maintaining core identity.

Respond with JSON in this format:
{
  "currentTraits": ["trait1", "trait2", "trait3"],
  "experienceImpact": "how experiences have affected the creature",
  "suggestedChanges": ["subtle change 1", "subtle change 2"],
  "consistency": 85,
  "evolutionReason": "explanation of why these changes make sense"
}`

  const creatureName = creature.firstName || creature.creatureType
  const { affection, trust, relationshipLevel, mood, totalInteractions } = creature.relationship

  const userPrompt = `Analyze personality evolution for ${creatureName}, a ${creature.personality} ${creature.creatureType}:

Current State:
- Base Personality: ${creature.personality}
- Relationship Level: ${relationshipLevel}
- Affection: ${affection}/100
- Trust: ${trust}/100
- Current Mood: ${mood}
- Total Interactions: ${totalInteractions}

Recent Experiences:
${recentExperiences.join("\n")}

Determine:
1. What core personality traits should remain consistent?
2. How have these experiences impacted emotional development?
3. What subtle personality shifts would feel natural?
4. How much consistency (0-100) should be maintained?
5. Why these changes make sense narratively?

Note: Personality should evolve slowly and subtly, maintaining core identity while reflecting growth.`

  try {
    const response = await callReasoner(config, systemPrompt, userPrompt)
    
    if (response.success && response.conclusion) {
      const parsed = JSON.parse(response.conclusion)
      console.log("🧠 Personality Evolution Reasoning:", response.reasoning)
      return parsed as PersonalityEvolution
    }
    
    return null
  } catch (error) {
    console.error("Error analyzing personality evolution:", error)
    return null
  }
}

/**
 * Make complex emotional decisions in conflicting situations
 */
export const makeEmotionalDecision = async (
  config: AIConfig,
  creature: CreatureData,
  situation: string,
  options: string[]
): Promise<{ decision: string; reasoning: string } | null> => {
  const systemPrompt = `You are an emotional intelligence expert helping a creature make authentic decisions in complex social situations.

Consider the creature's personality, relationship status, and emotional state to choose the most authentic response.

Respond with JSON in this format:
{
  "decision": "the chosen option",
  "reasoning": "detailed explanation of why this choice is most authentic"
}`

  const creatureName = creature.firstName || creature.creatureType
  const { affection, trust, relationshipLevel, mood } = creature.relationship

  const userPrompt = `${creatureName} (${creature.personality} ${creature.creatureType}) faces this situation:

${situation}

Creature's Current State:
- Relationship Level: ${relationshipLevel}
- Affection: ${affection}/100
- Trust: ${trust}/100
- Mood: ${mood}

Available Options:
${options.map((opt, idx) => `${idx + 1}. ${opt}`).join("\n")}

Which option is most authentic to this creature's personality and current emotional state?
Consider both short-term feelings and long-term relationship health.`

  try {
    const response = await callReasoner(config, systemPrompt, userPrompt)
    
    if (response.success && response.conclusion) {
      const parsed = JSON.parse(response.conclusion)
      console.log("🧠 Emotional Decision Reasoning:", response.reasoning)
      return {
        decision: parsed.decision,
        reasoning: parsed.reasoning || response.reasoning || parsed.reasoning,
      }
    }
    
    return null
  } catch (error) {
    console.error("Error making emotional decision:", error)
    return null
  }
}

/**
 * Plan autonomous interaction timing and strategy
 */
export const planAutonomousInteraction = async (
  config: AIConfig,
  creature: CreatureData,
  timeSinceLastInteraction: number,
  recentUserActivity: string
): Promise<{ shouldInitiate: boolean; approach: string; reason: string } | null> => {
  const systemPrompt = `You are a social timing expert determining when and how a creature should initiate interaction.

Consider the creature's personality, relationship status, and user's recent activity patterns.

Respond with JSON in this format:
{
  "shouldInitiate": true,
  "approach": "how to initiate (casual, affectionate, playful, concerned, etc.)",
  "reason": "why this timing and approach makes sense"
}`

  const creatureName = creature.firstName || creature.creatureType
  const { affection, trust, relationshipLevel, mood } = creature.relationship
  const hoursSinceLastInteraction = Math.floor(timeSinceLastInteraction / (1000 * 60 * 60))

  const userPrompt = `Should ${creatureName} (${creature.personality} ${creature.creatureType}) initiate interaction now?

Creature's State:
- Personality: ${creature.personality}
- Relationship Level: ${relationshipLevel}
- Affection: ${affection}/100
- Trust: ${trust}/100
- Mood: ${mood}

Context:
- Hours since last interaction: ${hoursSinceLastInteraction}
- Recent user activity: ${recentUserActivity}

Consider:
1. Would initiating now feel natural or pushy?
2. What approach matches the creature's personality and relationship level?
3. Is the user likely receptive right now?
4. Does the creature have a valid reason to reach out?

A creature shouldn't be clingy, but also shouldn't be too distant.`

  try {
    const response = await callReasoner(config, systemPrompt, userPrompt)
    
    if (response.success && response.conclusion) {
      const parsed = JSON.parse(response.conclusion)
      console.log("🧠 Autonomous Interaction Reasoning:", response.reasoning)
      return {
        shouldInitiate: parsed.shouldInitiate,
        approach: parsed.approach,
        reason: parsed.reason || response.reasoning || "",
      }
    }
    
    return null
  } catch (error) {
    console.error("Error planning autonomous interaction:", error)
    return null
  }
}

/**
 * Analyze conversation and suggest relationship-building actions
 */
export const suggestRelationshipActions = async (
  config: AIConfig,
  creature: CreatureData,
  conversationHistory: Message[]
): Promise<string[] | null> => {
  const systemPrompt = `You are a relationship coach suggesting specific actions that would strengthen the bond.

Respond with JSON in this format:
{
  "actions": [
    "specific action 1 the creature could take",
    "specific action 2 the creature could take",
    "specific action 3 the creature could take"
  ]
}`

  const creatureName = creature.firstName || creature.creatureType
  const { affection, trust, relationshipLevel } = creature.relationship
  
  const recentConversation = conversationHistory.slice(-10)
    .map(msg => `${msg.role}: ${msg.content}`)
    .join("\n")

  const userPrompt = `Based on this recent interaction with ${creatureName}:

${recentConversation}

Current Status:
- Relationship: ${relationshipLevel}
- Affection: ${affection}/100
- Trust: ${trust}/100

Suggest 3 specific, actionable things the creature could do to strengthen this relationship.
Consider the creature's personality (${creature.personality}) and current dynamics.

Examples: ask a meaningful question, share a vulnerable moment, plan something together, etc.`

  try {
    const response = await callReasoner(config, systemPrompt, userPrompt)
    
    if (response.success && response.conclusion) {
      const parsed = JSON.parse(response.conclusion)
      console.log("🧠 Relationship Actions Reasoning:", response.reasoning)
      return parsed.actions
    }
    
    return null
  } catch (error) {
    console.error("Error suggesting relationship actions:", error)
    return null
  }
}
