import { GoogleGenAI, Type } from "@google/genai";
import { CreatePollData, Poll } from "../types";

// Helper to get client safely
const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing");
    throw new Error("API Key is missing. Please set it in the environment.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Generates a poll question and options based on a topic string.
 */
export const generatePollFromTopic = async (topic: string): Promise<CreatePollData> => {
  const ai = getClient();
  
  const prompt = `Create an engaging and thought-provoking poll about the following topic: "${topic}". 
  Provide a clear question and 4 distinct, concise options.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["question", "options"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);
    return {
      question: data.question,
      options: data.options
    };

  } catch (error) {
    console.error("Error generating poll:", error);
    throw error;
  }
};

/**
 * Analyzes the results of a poll.
 */
export const analyzePollResults = async (poll: Poll): Promise<string> => {
  const ai = getClient();

  // Format data for the prompt
  const resultsSummary = poll.options
    .map(o => `- ${o.text}: ${o.votes} votes`)
    .join("\n");

  const prompt = `
    Analyze the following voting results for the poll question: "${poll.question}".
    
    Results:
    ${resultsSummary}
    
    Total Votes: ${poll.totalVotes}
    
    Provide a brief, witty, and insightful commentary on the winning option and the general trend of opinion. Keep it under 3 sentences.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "Could not generate analysis.";
  } catch (error) {
    console.error("Error analyzing results:", error);
    return "Unable to analyze results at this time.";
  }
};
