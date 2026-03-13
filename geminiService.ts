
import { GoogleGenAI, Type } from "@google/genai";
import { Character } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateCharacterData = async (userPrompt?: string): Promise<Character> => {
  const baseInstruction = "Generate a unique random fantasy character with a creative name, a classic or unique class, and attributes.";
  const promptText = userPrompt 
    ? `Generate a fantasy character based on this description: "${userPrompt}". Ensure it fits a fantasy setting. Output details according to the schema.`
    : baseInstruction;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: promptText,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Character's full name" },
          class: { type: Type.STRING, description: "Character class (e.g., Chronomancer, Shadowblade, Sun-Paladin)" },
          lore: { type: Type.STRING, description: "A two-sentence captivating backstory summary" },
          attributes: {
            type: Type.OBJECT,
            properties: {
              strength: { type: Type.INTEGER, description: "Value 1-20" },
              agility: { type: Type.INTEGER, description: "Value 1-20" },
              intelligence: { type: Type.INTEGER, description: "Value 1-20" },
              charisma: { type: Type.INTEGER, description: "Value 1-20" },
              health: { type: Type.INTEGER, description: "Value 50-250" },
              mana: { type: Type.INTEGER, description: "Value 20-200" }
            },
            required: ["strength", "agility", "intelligence", "charisma", "health", "mana"]
          }
        },
        required: ["name", "class", "lore", "attributes"]
      }
    }
  });

  const text = response.text || "{}";
  const data = JSON.parse(text);
  return {
    ...data,
    id: Math.random().toString(36).substr(2, 9)
  } as Character;
};

export const generateCharacterLore = async (character: Character): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Write a unique one-to-two sentence origin story for a fantasy character named ${character.name}, a ${character.class}. 
    Stats: STR ${character.attributes.strength}, HP ${character.attributes.health}, MP ${character.attributes.mana}.
    The tone should be epic, evocative, and fitting for an ancient alchemist's chronicle. Do not use generic phrases.`,
  });

  return response.text?.trim() || "The stars were silent upon their arrival, leaving only a shadow where a soul should be.";
};

export const generateCharacterImage = async (character: Character): Promise<string | undefined> => {
  const prompt = `Portrait of a ${character.class} named ${character.name}. 
  Backstory: ${character.lore}. 
  Art Style: High-quality cartoon and video game character concept art, vibrant colors, clean stylized lines, 2D vector-like shading, expressive features, epic fantasy atmosphere, solid color background.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return undefined;
};
