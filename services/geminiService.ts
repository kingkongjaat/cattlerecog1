
import { GoogleGenAI, Type } from "@google/genai";
import { BreedInfo } from '../types';

// FIX: Adhering to Gemini API guidelines for API key initialization.
// The API key must be obtained directly from process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const breedInfoSchema = {
  type: Type.OBJECT,
  properties: {
    isAnimal: {
      type: Type.BOOLEAN,
      description: "Is there a clearly identifiable animal in the image?"
    },
    breed: {
      type: Type.STRING,
      description: "The identified breed of the animal. If it's a mixed breed, state that. If no animal, this can be an empty string."
    },
    description: {
      type: Type.STRING,
      description: "A brief description of the breed or a reason why an animal could not be identified."
    },
    characteristics: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of 3-5 key characteristics or fun facts about the breed. If no animal, this can be an empty array."
    },
    boundingBox: {
      type: Type.OBJECT,
      description: "A normalized bounding box for the primary detected animal. If no animal, this can be null.",
      properties: {
        x_min: { type: Type.NUMBER, description: "Normalized X coordinate of the top-left corner (0-1)." },
        y_min: { type: Type.NUMBER, description: "Normalized Y coordinate of the top-left corner (0-1)." },
        x_max: { type: Type.NUMBER, description: "Normalized X coordinate of the bottom-right corner (0-1)." },
        y_max: { type: Type.NUMBER, description: "Normalized Y coordinate of the bottom-right corner (0-1)." }
      },
    }
  },
  required: ["isAnimal", "breed", "description", "characteristics"]
};


export const identifyBreed = async (base64Image: string, mimeType: string): Promise<BreedInfo | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: "Analyze the animal in this image. Identify its breed (e.g., cattle, dog, buffalo, etc.). If it is a mixed breed, state that and list the likely dominant breeds. Provide a brief description and some key characteristics. If an animal is clearly visible, also provide a normalized bounding box for its location. If no animal is clearly visible, indicate that.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: breedInfoSchema,
      },
    });

    const jsonText = response.text.trim();
    if (jsonText) {
      return JSON.parse(jsonText) as BreedInfo;
    }
    return null;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get a response from the AI model.");
  }
};
