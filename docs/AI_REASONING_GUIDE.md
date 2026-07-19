# AI Reasoning Guide - DeepSeek V3.2-Exp

This guide explains how to use advanced AI reasoning features in Slime-chan using **DeepSeek-V3.2-Exp**.

## Model Overview

DeepSeek-V3.2-Exp has two modes:

### 1. `deepseek-chat` (Non-Thinking Mode) 🚀
- **Used for:** Real-time conversational responses
- **Speed:** Fast (~1-2 seconds)
- **Best for:** Chat replies, immediate interactions, quick decisions
- **Location:** `utils/aiService.ts`

### 2. `deepseek-reasoner` (Thinking Mode) 🧠
- **Used for:** Complex strategic analysis and planning
- **Speed:** Slower (~5-15 seconds) - shows reasoning process
- **Best for:** Deep analysis, complex decisions, strategic planning
- **Location:** `utils/aiReasoningService.ts`

---

## Advanced Features Using Reasoning Mode

### 1. 📊 Relationship Pattern Analysis

Analyzes the user's communication style and provides strategic insights for deepening relationships.

```typescript
import { analyzeRelationshipPatterns } from "@/utils/aiReasoningService"

const insight = await analyzeRelationshipPatterns(config, creature, conversationHistory)

// Returns:
{
  userCommunicationStyle: "warm and expressive, uses emojis",
  emotionalPatterns: ["seeks comfort", "shares personal stories"],
  suggestedApproaches: ["ask open-ended questions", "validate emotions"],
  potentialConcerns: ["may need more reassurance"],
  relationshipTrajectory: "moving toward close friendship"
}
```

**When to use:**
- Every 20-50 interactions to understand relationship dynamics
- When relationship seems stagnant
- Before major relationship milestones
- To personalize interaction strategies

---

### 2. 👥 Social Dynamics Analysis

Analyzes interactions between multiple creatures and provides group recommendations.

```typescript
import { analyzeSocialDynamics } from "@/utils/aiReasoningService"

const dynamics = await analyzeSocialDynamics(config, creatures)

// Returns:
{
  creatureRelationships: [
    {
      creature1: "Blobby",
      creature2: "Mushie",
      dynamic: "playful rivalry with mutual respect",
      suggestedInteractions: ["friendly teasing", "collaborative games"]
    }
  ],
  groupMood: "harmonious with playful energy",
  attentionBalance: "Blobby getting more attention, Mushie may feel neglected",
  recommendations: ["Include Mushie in conversations", "Create group activities"]
}
```

**When to use:**
- When you have 2+ creatures
- To prevent jealousy issues
- For planning group activities
- To understand creature interactions

---

### 3. 🧠 Memory Analysis

Extracts key moments from conversation history for deeper continuity.

```typescript
import { analyzeMemories } from "@/utils/aiReasoningService"

const memories = await analyzeMemories(config, creature, conversationHistory)

// Returns:
{
  keyMoments: [
    {
      content: "User shared they had a bad day at work",
      significance: "First vulnerable moment, trust building",
      emotionalWeight: 85
    }
  ],
  userPreferences: ["likes music", "enjoys evening conversations"],
  conversationThemes: ["personal growth", "emotions", "daily life"],
  suggestedCallbacks: ["How was work today?", "Remember when you told me about..."]
}
```

**When to use:**
- After 10+ meaningful conversations
- To create "memory banks" for personalization
- For generating natural callbacks
- To identify user preferences

---

### 4. 🎭 Personality Evolution

Determines how personality should naturally evolve based on experiences.

```typescript
import { analyzePersonalityEvolution } from "@/utils/aiReasoningService"

const evolution = await analyzePersonalityEvolution(config, creature, recentExperiences)

// Returns:
{
  currentTraits: ["playful", "energetic", "optimistic"],
  experienceImpact: "User's consistent kindness has built confidence",
  suggestedChanges: ["slightly more affectionate", "more willing to be vulnerable"],
  consistency: 85, // Keep 85% of personality intact
  evolutionReason: "Natural growth through positive relationship experiences"
}
```

**When to use:**
- Every 50-100 interactions for gradual evolution
- After major relationship milestones
- When creature reaches new relationship levels
- To maintain realistic character development

---

### 5. ⏰ Autonomous Interaction Planning

Intelligently decides when and how creatures should initiate conversations.

```typescript
import { planAutonomousInteraction } from "@/utils/aiReasoningService"

const plan = await planAutonomousInteraction(
  config, 
  creature, 
  timeSinceLastInteraction,
  "User just opened app"
)

// Returns:
{
  shouldInitiate: true,
  approach: "casual and playful",
  reason: "User just opened app after 6 hours, good timing for friendly check-in"
}
```

**When to use:**
- Before triggering autonomous speech
- To avoid being too clingy or distant
- To time interactions naturally
- To match approach with context

---

### 6. 🤔 Complex Emotional Decisions

Helps creatures make authentic decisions in conflicting situations.

```typescript
import { makeEmotionalDecision } from "@/utils/aiReasoningService"

const decision = await makeEmotionalDecision(
  config,
  creature,
  "User forgot to interact for 3 days",
  [
    "Be understanding and casual",
    "Express hurt feelings honestly",
    "Act distant to protect self",
    "Show excitement to see them again"
  ]
)

// Returns:
{
  decision: "Express hurt feelings honestly",
  reasoning: "With high trust (75), creature feels safe being vulnerable. This authenticity deepens relationship."
}
```

**When to use:**
- Complex social scenarios
- Conflicting emotional needs
- When multiple valid responses exist
- For more nuanced character behavior

---

### 7. 💡 Relationship Action Suggestions

Suggests specific actions to strengthen relationships based on conversation context.

```typescript
import { suggestRelationshipActions } from "@/utils/aiReasoningService"

const actions = await suggestRelationshipActions(config, creature, conversationHistory)

// Returns:
[
  "Ask about their favorite music genre based on earlier mention",
  "Share a playful slime fact to lighten the mood",
  "Invite them to name a new behavior or game"
]
```

**When to use:**
- After meaningful conversations
- When relationship feels stagnant
- To generate dynamic creature behaviors
- For planning future interactions

---

## Implementation Examples

### Basic Integration in Chat System

```typescript
// In your chat handler
import { generateSlimeResponse } from "@/utils/aiService" // Fast mode
import { analyzeRelationshipPatterns } from "@/utils/aiReasoningService" // Thinking mode

const handleUserMessage = async (message: string) => {
  // Use fast mode for immediate chat response
  const response = await generateSlimeResponse(config, creature, message)
  
  // Every 20 interactions, use thinking mode for deep analysis
  if (creature.relationship.totalInteractions % 20 === 0) {
    const insight = await analyzeRelationshipPatterns(config, creature, history)
    // Store insight for future use
    console.log("Deep Insight:", insight)
  }
}
```

### Using the Hook

```typescript
import { useCreatureReasoning } from "@/hooks/useCreatureReasoning"

const MyComponent = () => {
  const { analyzeRelationship, shouldInitiateInteraction } = useCreatureReasoning(creatureId)
  
  // Analyze relationship on demand
  const handleDeepAnalysis = async () => {
    const insight = await analyzeRelationship()
    if (insight) {
      // Use insights to improve interactions
    }
  }
  
  // Check if creature should talk
  const checkInteraction = async () => {
    const { shouldInitiate, approach } = await shouldInitiateInteraction()
    if (shouldInitiate) {
      // Trigger conversation with suggested approach
    }
  }
}
```

### Adding the Debug Panel

```typescript
// In CreatureGame.tsx or main component
import { ReasoningDebugPanel } from "@/components/CreatureGame/ui/ReasoningDebugPanel"

export const CreatureGame = () => {
  return (
    <div>
      {/* Your game UI */}
      
      {/* Add debug panel */}
      <ReasoningDebugPanel creatureId={activeCreatureId} />
    </div>
  )
}
```

---

## Performance Considerations

### Reasoning Mode is Slower
- Takes 5-15 seconds per call
- Shows thinking process (can be educational!)
- Don't use for real-time chat responses

### Use Cases by Speed:

**Fast Mode (`deepseek-chat`):**
- ✅ Chat responses
- ✅ Autonomous speech
- ✅ Quick name generation
- ✅ Immediate reactions

**Thinking Mode (`deepseek-reasoner`):**
- ✅ Relationship analysis
- ✅ Social dynamics planning
- ✅ Memory extraction
- ✅ Strategic decisions
- ✅ Personality evolution
- ✅ Complex emotional choices

---

## Cost Optimization

To minimize API costs while maximizing value:

1. **Cache results:** Store reasoning insights in local storage or database
2. **Use cooldowns:** Limit deep analysis to every N interactions
3. **Batch operations:** Analyze multiple things in one call when possible
4. **Smart triggers:** Only run reasoning when needed (milestones, issues, etc.)

Example caching:

```typescript
// Store insights in localStorage
const cachedInsight = localStorage.getItem(`insight-${creatureId}`)
if (cachedInsight && Date.now() - JSON.parse(cachedInsight).timestamp < 3600000) {
  // Use cached insight if less than 1 hour old
  return JSON.parse(cachedInsight).data
}

// Otherwise, get new insight
const insight = await analyzeRelationshipPatterns(config, creature, history)
localStorage.setItem(`insight-${creatureId}`, JSON.stringify({
  data: insight,
  timestamp: Date.now()
}))
```

---

## Future Ideas

Here are more advanced features you could build:

### 1. Emotional Contagion
Creatures pick up on user's emotional state and adjust accordingly.

### 2. Dream Sequences
During sleep, creatures "process" the day's interactions and have insights.

### 3. Gift Planning
Creature reasons about what gifts the user would appreciate.

### 4. Conflict Resolution
When multiple creatures disagree, use reasoning to mediate.

### 5. Long-term Goal Planning
Creatures set personal goals based on relationship dynamics.

### 6. Event Predictions
Predict when user might need emotional support based on patterns.

### 7. Story Generation
Generate personalized stories or memories based on relationship.

### 8. Personality Quiz Analysis
Analyze user's personality through conversation patterns.

---

## Debug & Testing

Use the `ReasoningDebugPanel` component to test all reasoning features:

1. Add it to your game UI
2. Click each button to test different analyses
3. View the AI's reasoning process in the results
4. Experiment with different relationship states

---

## API Key Setup

Make sure your `.env.local` has:

```bash
NEXT_PUBLIC_DEEPSEEK_API_KEY=your_api_key_here
```

Both `deepseek-chat` and `deepseek-reasoner` use the same API key.

---

## Summary

| Feature | Mode | Speed | Use Case |
|---------|------|-------|----------|
| Chat Responses | chat | Fast (1-2s) | Real-time conversation |
| Relationship Analysis | reasoner | Slow (5-15s) | Strategic insights |
| Social Dynamics | reasoner | Slow | Multi-creature planning |
| Memory Extraction | reasoner | Slow | Continuity & callbacks |
| Personality Evolution | reasoner | Slow | Character development |
| Interaction Timing | reasoner | Slow | Smart autonomous behavior |
| Emotional Decisions | reasoner | Slow | Complex scenarios |

**Golden Rule:** Use `chat` for speed, `reasoner` for depth. Never block user interactions with reasoning calls!

---

Happy reasoning! 🧠✨
