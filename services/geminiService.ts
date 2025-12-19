
// Fix: Use Type from @google/genai, remove deprecated Schema type
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchLiveGroundingData = async (query: string): Promise<{
  text: string,
  sources: Array<{title: string, uri: string}>
}> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Search for current official disaster alerts or environmental status in Thailand related to: ${query}. 
      Provide a brief tactical summary focusing on the next 30-40 days.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Official Source",
      uri: chunk.web?.uri || "#"
    })) || [];

    return {
      text: response.text || "No live data found.",
      sources: sources
    };
  } catch (e) {
    return { text: "Neural search failed. Relying on local archives.", sources: [] };
  }
};

export const generateTacticalForecast = async (riskType: string, liveData: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on this live data: "${liveData}", provide a 3-sentence tactical forecast for ${riskType} resilience. Use an authoritative, proactive tone.`,
      config: {
        systemInstruction: "You are ARWEEN Core. Focus on structural prevention and zero damage goals."
      }
    });
    return response.text || "Forecast unavailable.";
  } catch (e) {
    return "Strategic analysis offline. Manual monitoring required.";
  }
};

export const analyzeProofOfDelivery = async (base64Image: string, manifestContext?: string): Promise<{
  status: 'APPROVED' | 'REJECTED';
  confidence_score: number;
  reasoning: string;
  payment_trigger: boolean;
  manifest_match: boolean;
  recovery_tip?: string;
}> => {
  try {
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        status: { type: Type.STRING, enum: ["APPROVED", "REJECTED"] },
        confidence_score: { type: Type.INTEGER },
        reasoning: { type: Type.STRING },
        payment_trigger: { type: Type.BOOLEAN },
        manifest_match: { type: Type.BOOLEAN },
        recovery_tip: { type: Type.STRING }
      },
      required: ["status", "confidence_score", "reasoning", "payment_trigger", "manifest_match"],
    };

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image } },
          { text: `Verify this Truth Audit. Manifest: ${manifestContext || "None"}. 
          Check for damage, label legibility, and context. Return JSON.` }
        ]
      },
      config: {
        systemInstruction: `You are the "ARWEEN AI Core". Authenticate logistics actions for the Zero Damage Goal.`,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error: any) {
    return { status: 'REJECTED', confidence_score: 0, reasoning: "System Error", payment_trigger: false, manifest_match: false };
  }
};

export const parseManifestFile = async (fileContent: string): Promise<Array<{
  id: string,
  name: string,
  qty: string,
  auditCriteria: string[]
}>> => {
  try {
    const responseSchema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          qty: { type: Type.STRING },
          auditCriteria: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["id", "name", "qty", "auditCriteria"]
      }
    };

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extract declaration metadata: ${fileContent}`,
      config: { responseMimeType: "application/json", responseSchema: responseSchema }
    });

    return JSON.parse(response.text || "[]");
  } catch (e) {
    return [];
  }
};

export const generateCargoInsights = async (manifest: any[]): Promise<{
  priority_ranking: Array<{name: string, priority: number, logic: string}>,
  logistics_risk: string,
  storage_advice: string
}> => {
  try {
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        priority_ranking: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              priority: { type: Type.INTEGER },
              logic: { type: Type.STRING }
            },
            required: ["name", "priority", "logic"]
          }
        },
        logistics_risk: { type: Type.STRING },
        storage_advice: { type: Type.STRING }
      },
      required: ["priority_ranking", "logistics_risk", "storage_advice"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze resilience for: ${JSON.stringify(manifest)}`,
      config: { responseMimeType: "application/json", responseSchema: responseSchema }
    });

    return JSON.parse(response.text || "{}");
  } catch (e) {
    return { priority_ranking: [], logistics_risk: "Unknown", storage_advice: "Standard protocols" };
  }
};

export const generatePerpAdvice = async (riskType: string, lang: 'en' | 'th'): Promise<Array<{day: number, action: string, category: string}>> => {
    try {
        const responseSchema = {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    day: { type: Type.INTEGER },
                    action: { type: Type.STRING },
                    category: { 
                      type: Type.STRING,
                      enum: ["PREPARATION", "ASSET_PROTECTION", "EVACUATION", "SURVIVAL"]
                    }
                },
                required: ["day", "action", "category"]
            }
        };

        const langName = lang === 'th' ? 'Thai' : 'English';

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: `Create a 40-day PROACTIVE resilience plan for ${riskType} in ${langName}. 
            Focus on D-40, D-20, D-7 specific prevention actions.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema
            }
        });

        return JSON.parse(response.text || "[]");
    } catch (e) {
        return [{ day: 40, action: "Initialize emergency protocol.", category: "PREPARATION" }];
    }
}
