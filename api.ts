
import { PredictionResponse, NetworkStats, Recommendation, PredictionResults, Quest, DiagnosticQuestion, DiagnosticAnalysis, DiagnosticAnswer } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper to strip Markdown code blocks from AI responses before parsing
 */
const parseSafeJson = (text: string) => {
  try {
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("JSON Parse Error:", e, "Raw text:", text);
    throw new Error("Failed to process AI response");
  }
};

/**
 * Enhanced ML Prediction Logic
 */
export const calculateNewStats = async (
  currentStats: PredictionResults, 
  impacts: Partial<PredictionResults>[]
): Promise<PredictionResponse> => {
  await new Promise(resolve => setTimeout(resolve, 600));

  const newStats = { ...currentStats };

  impacts.forEach(impact => {
    Object.keys(impact).forEach(key => {
      const k = key as keyof PredictionResults;
      const change = impact[k] || 0;
      const multiplier = newStats[k] > 80 ? 0.5 : 1;
      newStats[k] = Math.min(100, Math.max(0, newStats[k] + (change * multiplier)));
    });
  });

  return {
    predictions: newStats,
    metadata: {
      model_version: "v3.1-dynamic-engine",
      as_of: new Date().toISOString()
    }
  };
};

/**
 * AI-Powered Quest Generation
 */
export const generateTailoredQuests = async (goals: string[]): Promise<Quest[]> => {
  const goalPrompt = goals.length > 0 ? goals.join(", ") : "general self-improvement and focus";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate 3 specific RPG-style quests for a user focusing on: ${goalPrompt}. 
      Return as JSON array of quests. 
      Stat categories are: growth, productivity, focus, resilience, social_health.
      Each quest must have: id, title, description, category, impact (positive values), failureImpact (negative values), type (daily or weekly), and a deadline (ISO string for roughly 24h or 7 days from now).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              category: { type: Type.STRING },
              impact: {
                type: Type.OBJECT,
                properties: {
                  growth: { type: Type.NUMBER },
                  productivity: { type: Type.NUMBER },
                  focus: { type: Type.NUMBER },
                  resilience: { type: Type.NUMBER },
                  social_health: { type: Type.NUMBER },
                }
              },
              failureImpact: {
                type: Type.OBJECT,
                properties: {
                  growth: { type: Type.NUMBER },
                  productivity: { type: Type.NUMBER },
                  focus: { type: Type.NUMBER },
                  resilience: { type: Type.NUMBER },
                  social_health: { type: Type.NUMBER },
                }
              },
              type: { type: Type.STRING },
              deadline: { type: Type.STRING }
            },
            required: ["id", "title", "description", "category", "impact", "failureImpact", "type", "deadline"]
          }
        }
      }
    });

    const rawQuests = parseSafeJson(response.text || '[]');
    return rawQuests.map((q: any) => ({
      ...q,
      completed: false,
      failed: false
    }));
  } catch (e) {
    console.error("Failed to generate AI quests", e);
    return [];
  }
};

/**
 * Mode-aware Diagnostic Question Generation
 */
export const generateDeepDiagnostic = async (goals: string[], mode: 'normal' | 'deep'): Promise<DiagnosticQuestion[]> => {
  const count = mode === 'deep' ? 15 : 10;
  
  const normalPrompt = `
    - Use VERY simple, everyday language. 
    - Focus on basic daily life: chores, family, waiting in lines, eating, waking up.
    - Scenarios: A neighbor asking for a favor, a broken kitchen tool, a noisy room.`;
    
  const deepPrompt = `
    - Use philosophical and introspective language. 
    - Target the user's deep thoughts, core values, and hidden fears.
    - Scenarios: Existential legacy, the nature of personal truth, the balance of solitude and social duty, internal moral dilemmas.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate ${count} behavioral questions to check a user's life stats. 
      User's goals: ${goals.join(", ")}.
      Mode: ${mode.toUpperCase()}.
      
      INSTRUCTIONS for ${mode.toUpperCase()} mode:
      ${mode === 'deep' ? deepPrompt : normalPrompt}
      
      CRITICAL: Provide 3 nuanced options per question that explore intensity or context.
      Return JSON array: id, statement, options (array of {label, value, context}), targetStat. Values should be 1-10.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              statement: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.NUMBER },
                    context: { type: Type.STRING }
                  },
                  required: ["label", "value", "context"]
                },
                minItems: 3,
                maxItems: 3
              },
              targetStat: { type: Type.STRING }
            },
            required: ["id", "statement", "options", "targetStat"]
          }
        }
      }
    });
    return parseSafeJson(response.text || '[]');
  } catch (e) {
    console.error("Diagnostic Generation failed:", e);
    throw e;
  }
};

/**
 * Deep Diagnostic Analysis
 */
export const analyzeDeepDiagnostic = async (answers: { statement: string, value: number, targetStat: string }[]): Promise<DiagnosticAnalysis> => {
  const content = answers.map(a => `Statement: ${a.statement}\nTarget: ${a.targetStat}\nUser Selected Weight: ${a.value}/10`).join("\n\n");
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Establish a new Life RPG baseline from these assessments.
      ${content}
      Calculate growth, productivity, focus, resilience, and social_health (0-100).
      Provide an insightful 'Insight' property summarizing their 'Internal Operating System'.
      Return JSON with: stats (object), suggestedLevel (1-50), insight (string), xpReward (1200-2400).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            stats: {
              type: Type.OBJECT,
              properties: {
                growth: { type: Type.NUMBER },
                productivity: { type: Type.NUMBER },
                focus: { type: Type.NUMBER },
                resilience: { type: Type.NUMBER },
                social_health: { type: Type.NUMBER }
              }
            },
            suggestedLevel: { type: Type.NUMBER },
            insight: { type: Type.STRING },
            xpReward: { type: Type.NUMBER }
          },
          required: ["stats", "suggestedLevel", "insight", "xpReward"]
        }
      }
    });
    return parseSafeJson(response.text || '{}');
  } catch (e) {
    console.error("Deep Analysis failed:", e);
    throw e;
  }
};

export const fetchNetworkStats = async (): Promise<NetworkStats> => {
  return {
    totalUsers: 14502,
    connections: 89403,
    density: 0.12,
    centrality: 0.85
  };
};

export const fetchRecommendations = async (): Promise<Recommendation[]> => {
  return [
    { id: '1', name: 'Dr. Sarah Chen', reason: 'High Focus Similarity', mutualFriends: 12, avatar: 'https://picsum.photos/seed/sarah/100' },
    { id: '2', name: 'Alex Rivera', reason: 'Common Interest: Deep Work', mutualFriends: 4, avatar: 'https://picsum.photos/seed/alex/100' },
    { id: '3', name: 'Jordan Hayes', reason: 'Resilience Mentor', mutualFriends: 0, avatar: 'https://picsum.photos/seed/jordan/100' }
  ];
};
