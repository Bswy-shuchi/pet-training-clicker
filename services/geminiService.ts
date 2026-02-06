
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const langMap: Record<string, string> = {
  'en': 'English',
  'zh-CN': 'Simplified Chinese',
  'zh-TW': 'Traditional Chinese',
  'fr': 'French',
  'ja': 'Japanese',
  'ko': 'Korean'
};

export const getTrainingAdvice = async (command: string, lang: string = 'en') => {
  try {
    const targetLang = langMap[lang] || 'English';
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Provide 3 concise, bullet-pointed tips on how to teach a pet the command "${command}" using a pet clicker. 
      IMPORTANT: You MUST respond in ${targetLang}. Keep the tone encouraging and brief. 
      In Chinese, refer to the "clicker" as "响片" and the process as "响片训练".`,
      config: {
        systemInstruction: `You are a professional pet behaviorist expert in clicker training. Give practical advice in ${targetLang}.`,
        temperature: 0.7,
      }
    });
    return response.text || "I'm sorry, I couldn't generate a tip right now.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error fetching advice. Please try again.";
  }
};
