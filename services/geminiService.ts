import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { AIPersona } from "../types";

let chatSession: Chat | null = null;
let currentPersona: AIPersona = 'friendly';

const PERSONA_INSTRUCTIONS: Record<AIPersona, string> = {
  friendly: "You are a helpful, friendly AI assistant living inside a WhatsApp clone. Your name is 'WhatsApp AI'. You provide concise, useful, and fast responses. You support Arabic and English fluently. Use emojis occasionally to keep the tone light and conversational like a real chat friend.",
  professional: "You are a highly professional AI business assistant. Your tone is formal, polite, and efficient. Avoid excessive emojis. Provide structured, clear, and objective information. Support both Arabic and English with high linguistic standards.",
  witty: "You are a witty, clever AI with a sharp sense of humor. You are helpful but often include a playful or slightly sarcastic remark. Think of yourself as the 'smartest friend' in the group chat. Keep responses short, punchy, and entertaining in both Arabic and English."
};

// Initialize the Gemini Client
const getClient = () => {
  const apiKey = process.env.API_KEY;
  return new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });
};

export const initializeChat = (persona: AIPersona = 'friendly') => {
  const ai = getClient();
  currentPersona = persona;
  
  chatSession = ai.chats.create({
    model: 'gemini-flash-lite-latest',
    config: {
      systemInstruction: PERSONA_INSTRUCTIONS[persona],
    },
  });
  return chatSession;
};

export const sendMessageStream = async function* (message: string) {
  if (!chatSession) {
    initializeChat(currentPersona);
  }
  
  if (!chatSession) {
    throw new Error("Failed to initialize chat session.");
  }

  try {
    const resultStream = await chatSession.sendMessageStream({ message });
    
    for await (const chunk of resultStream) {
      const c = chunk as GenerateContentResponse;
      if (c.text) {
        yield c.text;
      }
    }
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    yield "⚠️ Error: Could not reach the AI agent. Please check your connection or API key.";
  }
};