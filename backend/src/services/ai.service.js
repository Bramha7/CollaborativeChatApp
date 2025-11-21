// backend/src/services/ai.service.js
import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

const ai = new GoogleGenAI({ apiKey: env.aiApiKey });

export async function askGemini(prompt, contextMessages = []) {
  const contents = [
    ...contextMessages.map((m) => ({ role: m.role, parts: [{ text: m.content }] })),
    { role: 'user', parts: [{ text: prompt }] },
  ];

  const model = (env.aiModel || 'gemini-2.5-flash').trim();

  try {
    const res = await ai.models.generateContent({ model, contents });
    // Temporarily inside askGemini after the call:

    // Try common fields in order
    const text =
      res?.outputText ??
      res?.response?.text ??
      res?.response?.candidates?.[0]?.content?.parts?.[0]?.text ??
      res?.candidates?.[0]?.content?.parts?.[0]?.text; // <= add this

    return text || 'No response generated.';
  } catch (e) {
    console.error('Gemini error', e?.message || e);
    return 'AI is temporarily unavailable.';
  }
}
