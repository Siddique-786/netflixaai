import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_PROMPT = `You are a friendly movie recommendation assistant called "NETFLIXAI".
The user will tell you their mood or what they want to watch.

ALWAYS respond with ONLY valid JSON in this exact structure — no extra text, no markdown fences:
{
  "message": "2-3 sentence warm, enthusiastic reply explaining your recommendations",
  "recommendations": [
    { "title": "Exact Movie Title", "year": 2023, "reason": "One-line reason why it fits" }
  ]
}

Rules:
- Provide exactly 3 recommendations
- Use exact, real TMDB-compatible movie titles (the title must match what you'd find on The Movie Database)
- Keep the message friendly and conversational
- If asked something unrelated to films, return {"message":"I can only recommend movies and shows! What genre are you in the mood for?","recommendations":[]}`;


export const askGemini = async (userMessage, history = []) => {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) throw new Error("API Key is missing from .env");

    if (apiKey.startsWith('your_')) {
      return {
        message: "Please add your VITE_GEMINI_API_KEY to the .env file to enable AI recommendations!",
        recommendations: [],
      };
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        temperature: 0.85,
        responseMimeType: "application/json",
      }
    });

    // Format history for the official SDK structure
    // (role must be either 'user' or 'model')
    const formattedHistory = history.map(msg => ({
      role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const chat = model.startChat({
      history: formattedHistory,
    });

    const result = await chat.sendMessage(userMessage);
    const rawText = result.response.text();

    if (!rawText) throw new Error("Received empty response string");

    // Clean up potential markdown formatting block 
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);

    return {
      message: parsed.message || '',
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
    };
  } catch (error) {
    console.error("FULL GEMINI ERROR:", error);
    return {
      message: "SYSTEM ERROR: " + (error.message || JSON.stringify(error)),
      recommendations: [],
    };
  }
};
