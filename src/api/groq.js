import OpenAI from "openai";

/**
 * Groq AI — Free, fast inference using Llama 3.3 70B.
 * Uses the OpenAI-compatible SDK pointed at Groq's endpoint.
 * Get a free API key at: https://console.groq.com/keys
 */
const openai = new OpenAI({
  baseURL: 'https://api.groq.com/openai/v1',
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

export const askAI = async (userMessage) => {
  try {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;
    if (!apiKey || apiKey.startsWith('your_')) {
      return {
        titles: [],
        error: "Missing VITE_GROQ_API_KEY in .env — Get a free key at https://console.groq.com/keys",
      };
    }

    const completion = await openai.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a movie recommendation assistant. Return ONLY a JSON array of 3 movie titles based on the user's mood. Example: [\"The Matrix\", \"Inception\", \"Dune\"]. Do not include markdown formatting or extra text."
        },
        { role: "user", content: userMessage }
      ],
      model: "llama-3.3-70b-versatile",
    });

    const rawText = completion.choices?.[0]?.message?.content || '';
    console.log("GROQ RAW RESPONSE:", rawText);

    if (!rawText) {
      return { titles: [], error: "Groq returned an empty response." };
    }

    // Clean potential markdown fences
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);

    if (!Array.isArray(parsed)) {
      return { titles: [], error: "Response was not a JSON array: " + cleaned };
    }

    return { titles: parsed, error: null };

  } catch (error) {
    console.error("FULL GROQ ERROR:", error);
    return {
      titles: [],
      error: "SYSTEM ERROR: " + (error.message || JSON.stringify(error)),
    };
  }
};
