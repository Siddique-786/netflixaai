import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: import.meta.env.VITE_DEEPSEEK_API_KEY,
  dangerouslyAllowBrowser: true,
});

/**
 * Ask DeepSeek for movie recommendations.
 * Returns an array of movie title strings, e.g. ["The Matrix", "Inception", "Dune"]
 */
export const askDeepSeek = async (userMessage) => {
  try {
    const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY;
    if (!apiKey || apiKey.startsWith('your_')) {
      return {
        titles: [],
        error: "Missing VITE_DEEPSEEK_API_KEY in .env file.",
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
      model: "deepseek-chat",
    });

    const rawText = completion.choices?.[0]?.message?.content || '';
    console.log("DEEPSEEK RAW RESPONSE:", rawText);

    if (!rawText) {
      return { titles: [], error: "DeepSeek returned an empty response." };
    }

    // Clean potential markdown fences
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);

    if (!Array.isArray(parsed)) {
      return { titles: [], error: "DeepSeek response was not a JSON array: " + cleaned };
    }

    return { titles: parsed, error: null };

  } catch (error) {
    console.error("FULL DEEPSEEK ERROR:", error);
    return {
      titles: [],
      error: "SYSTEM ERROR: " + (error.message || JSON.stringify(error)),
    };
  }
};
