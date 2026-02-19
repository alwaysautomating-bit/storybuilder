import { GoogleGenAI, Type } from "@google/genai";
import { UserStory, AcceptanceCriterion, StoryAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeStory = async (
  story: UserStory,
  criteria: AcceptanceCriterion[]
): Promise<StoryAnalysis> => {
  const prompt = `
    Analyze the following User Story components and Acceptance Criteria for clarity, specificity, and quality.
    
    Story:
    - Role: ${story.role}
    - Goal: ${story.goal}
    - Benefit: ${story.benefit}
    
    Acceptance Criteria:
    ${criteria.map(c => `- ${c.text}`).join('\n')}

    Please evaluate based on:
    1. Vague vs Specific language.
    2. The INVEST principles (Independent, Negotiable, Valuable, Estimable, Small, Testable).
    3. Proper "As a... I want... So that..." structure.
    4. Estimate story points using the Fibonacci sequence (1, 2, 3, 5, 8, 13, 21) based on Complexity, Uncertainty, and Effort.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          feedback: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                field: { type: Type.STRING, description: "One of 'role', 'goal', 'benefit', 'overall'" },
                type: { type: Type.STRING, description: "One of 'success', 'warning', 'info'" },
                message: { type: Type.STRING },
                suggestion: { type: Type.STRING }
              },
              required: ["field", "type", "message", "suggestion"]
            }
          },
          investChecks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                label: { type: Type.STRING },
                definition: { type: Type.STRING },
                passed: { type: Type.BOOLEAN },
                reasoning: { type: Type.STRING }
              },
              required: ["id", "label", "definition", "passed", "reasoning"]
            }
          },
          refinedStory: { type: Type.STRING, description: "A rewritten, high-quality version of the story." },
          estimation: {
            type: Type.OBJECT,
            properties: {
              points: { type: Type.INTEGER, description: "Fibonacci number estimation." },
              reasoning: { type: Type.STRING, description: "Brief explanation for the points." },
              breakdown: {
                type: Type.OBJECT,
                properties: {
                  complexity: { type: Type.STRING, description: "Low, Medium, or High" },
                  uncertainty: { type: Type.STRING, description: "Low, Medium, or High" },
                  effort: { type: Type.STRING, description: "Low, Medium, or High" }
                },
                required: ["complexity", "uncertainty", "effort"]
              }
            },
            required: ["points", "reasoning", "breakdown"]
          }
        },
        required: ["feedback", "investChecks", "estimation"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("Could not analyze story. Please try again.");
  }
  try {
    return JSON.parse(text.trim()) as StoryAnalysis;
  } catch (e) {
    console.error("Failed to parse Gemini response:", e);
    throw new Error("Could not analyze story. Please try again.");
  }
};

export const generateDraftStory = async (input: string): Promise<UserStory> => {
  const prompt = `
    Based on this simple description: "${input}", generate a high-quality User Story following the "As a [Role], I want [Goal], so that [Benefit]" framework.
    Return ONLY the three parts in a JSON object.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          goal: { type: Type.STRING },
          benefit: { type: Type.STRING }
        },
        required: ["role", "goal", "benefit"]
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("Failed to generate a draft.");
  }
  try {
    return JSON.parse(text.trim()) as UserStory;
  } catch (e) {
    console.error("Failed to parse draft story:", e);
    throw new Error("Failed to generate a draft.");
  }
};

export const generateAcceptanceCriteria = async (story: UserStory): Promise<string[]> => {
  const prompt = `
    Generate 3-5 high-quality acceptance criteria for the following User Story:
    As a ${story.role}, I want to ${story.goal}, so that ${story.benefit}.
    
    Ensure they are specific, testable, and cover primary success paths and key constraints.
    Return ONLY an array of strings in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("Failed to generate criteria.");
  }
  try {
    return JSON.parse(text.trim()) as string[];
  } catch (e) {
    console.error("Failed to parse acceptance criteria:", e);
    throw new Error("Failed to generate criteria.");
  }
};