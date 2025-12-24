
import { GoogleGenAI } from "@google/genai";
import { Investor } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getInvestorInsights(investor: Investor): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a 3-sentence concise 'Founder's Insight' for the VC firm ${investor.name}. 
      They focus on ${investor.stage} rounds with cheque sizes of ${investor.chequeSize}. 
      Key sectors they focus on: ${investor.niches.join(', ')}.
      Key portfolio companies: ${investor.portfolio.join(', ')}.
      Explain why a founder in these niches should choose them.`,
      config: {
        temperature: 0.7,
      }
    });
    return response.text || "No insights available at this time.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to load AI insights. Check back later.";
  }
}
