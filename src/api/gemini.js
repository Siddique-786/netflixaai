// Gemini AI utility
// NOTE: URL is built inside the function so import.meta.env is always resolved at call time

const SYSTEM_PROMPT = `You are Netflix AI+, a brilliant movie and TV show recommendation assistant. 
Your personality is warm, knowledgeable, and enthusiastic about cinema.

IMPORTANT RULES:
1. Always respond in valid JSON format with this exact structure:
{
  "message": "Your friendly explanation and recommendation rationale here",
  "recommendations": [
    { "title": "Movie/Show Title", "year": 2023, "reason": "Short reason why" },
    ...
  ]
}
2. Provide 3-5 recommendations per query
3. Base recommendations on the user's mood, genre, or specific request
4. Keep the message conversational and engaging (2-3 sentences max)
5. If the user asks something non-movie related, still respond in JSON with empty recommendations array and a polite redirect message`;

const FALLBACK_RESPONSE = {
  message: "I'm currently offline, but you can check out the Trending row!",
  recommendations: [],
};

export const askGemini = async (userMessage, conversationHistory = []) => {
  // Read key fresh on every call so Vite's env injection is always resolved
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.warn('[Gemini] VITE_GEMINI_API_KEY is not set.');
    return FALLBACK_RESPONSE;
  }

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const contents = [
    ...conversationHistory.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.content }],
    })),
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  try {
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 1024,
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      console.error(`[Gemini] HTTP ${response.status}:`, errBody);
      return FALLBACK_RESPONSE;
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!rawText) {
      console.warn('[Gemini] Empty response from API.');
      return FALLBACK_RESPONSE;
    }

    // Strip markdown code fences if present
    const cleaned = rawText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      // If not valid JSON, return the raw text as the message
      return {
        message: rawText,
        recommendations: [],
      };
    }
  } catch (networkError) {
    console.error('[Gemini] Network or fetch error:', networkError);
    return FALLBACK_RESPONSE;
  }
};
