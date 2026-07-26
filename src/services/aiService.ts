import { GoogleGenAI, Type } from "@google/genai";
import { DonationType, PriorityLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function suggestWasteReduction(userHistory: any[]) {
  const prompt = `Based on the following donation history: ${JSON.stringify(userHistory)}, suggest 3 actionable tips to reduce household waste and improve redistribution efficiency. Return as a JSON array of strings.`;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI suggestWasteReduction error:", error);
    return ["Store food properly to extend shelf life.", "Donate items before they become unusable.", "Plan meals to reduce food waste."];
  }
}

export async function calculatePriority(donation: { type: string, expiryDate?: string, quantity: string, distance?: number, ngoDemand?: number }) {
  const prompt = `Calculate a priority score (1-100) and level (High, Medium, Low) for this donation: ${JSON.stringify(donation)}. 
  Formula: Priority = (Expiry Urgency + NGO Demand + Quantity) / Distance (simulated).
  Factors:
  - Food expiry (urgent if < 3 days)
  - NGO Demand (1-10)
  - Quantity (1-10)
  - Distance (1-50 km)
  Return a JSON object with "score" (number) and "level" (string).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            level: { type: Type.STRING, enum: ["High", "Medium", "Low"] }
          },
          required: ["score", "level"]
        }
      }
    });
    return JSON.parse(response.text || '{"score": 50, "level": "Medium"}');
  } catch (error) {
    console.error("AI calculatePriority error:", error);
    return { score: 50, level: "Medium" as PriorityLevel };
  }
}

export async function categorizeItem(description: string): Promise<{ type: DonationType, category: string }> {
  const prompt = `Categorize this item description: "${description}". 
  Types allowed: "food", "clothes", "material".
  Return a JSON object with "type" and "category" (e.g. "girls", "boys", "furniture").`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: ["food", "clothes", "material"] },
            category: { type: Type.STRING }
          },
          required: ["type", "category"]
        }
      }
    });
    return JSON.parse(response.text || '{"type": "material", "category": "other"}');
  } catch (error) {
    console.error("AI categorizeItem error:", error);
    return { type: "material", category: "other" };
  }
}

export async function analyzeImage(base64Image: string): Promise<{ type: DonationType, category: string, description: string }> {
  const prompt = `Analyze this image of a donation item. 
  Detect its type ("food", "clothes", "material") and category (e.g. "boys clothes", "canned food", "wooden furniture").
  Also provide a brief description.
  Return as a JSON object.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { text: prompt },
        { inlineData: { mimeType: "image/jpeg", data: base64Image } }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, enum: ["food", "clothes", "material"] },
            category: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["type", "category", "description"]
        }
      }
    });
    return JSON.parse(response.text || '{"type": "material", "category": "other", "description": "Unknown item"}');
  } catch (error) {
    console.error("AI analyzeImage error:", error);
    return { type: "material", category: "other", description: "Unknown item" };
  }
}

export async function chatAssistant(message: string, context: any) {
  const prompt = `You are the EcoRedistribute AI Assistant. 
  Context: ${JSON.stringify(context)}
  User Message: "${message}"
  Answer questions about donation queries, waste reduction tips, and NGO suggestions. 
  Be professional, helpful, and concise.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("AI chatAssistant error:", error);
    return "I'm having trouble connecting to my brain right now. Please try again later!";
  }
}

export async function matchNGO(donation: any, ngos: any[]) {
  const prompt = `Match this donation: ${JSON.stringify(donation)} with the best NGO from this list: ${JSON.stringify(ngos)}.
  Consider:
  - NGO capacity
  - NGO specialization
  - Distance (simulated)
  - Past acceptance rate (simulated)
  Return the ID of the best NGO.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: { type: Type.STRING }
      }
    });
    return response.text?.trim() || ngos[0]?.userId;
  } catch (error) {
    console.error("AI matchNGO error:", error);
    return ngos[0]?.userId;
  }
}
