import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const chatModel = "gemini-3-flash-preview";

export async function* sendMessageStream(message: string, history: { role: "user" | "model"; parts: { text: string }[] }[]) {
  const chat = ai.chats.create({
    model: chatModel,
    config: {
      systemInstruction: "You are Nisar AI, a helpful and intelligent AI assistant. You are friendly, concise, and accurate.",
    },
    history: history,
  });

  const result = await chat.sendMessageStream({ message });
  for await (const chunk of result) {
    yield (chunk as GenerateContentResponse).text || "";
  }
}
