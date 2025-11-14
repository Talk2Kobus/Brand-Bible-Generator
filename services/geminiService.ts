
import { GoogleGenAI, Type } from "@google/genai";
import type { BrandConcepts } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateBrandConcepts(mission: string): Promise<BrandConcepts> {
  const model = "gemini-2.5-flash";
  const prompt = `
    Based on the following company mission, create a complete brand identity.
    Mission: "${mission}"

    Provide the output in a JSON format that strictly follows the provided schema.
    The 'hex' values must be valid 6-digit hexadecimal color codes starting with '#'.
    The font names must be valid Google Fonts.
    The logo and mockup prompts must be descriptive, artistic, and suitable for a text-to-image generation model like Imagen.
    - The primary logo prompt should be for a main, detailed logo.
    - The secondary marks prompts should be for simpler icons or alternative logo variations.
    - The business card and letterhead prompts should describe realistic mockups, incorporating the logo (descriptively), color palette, and typography in a professional design.
  `;
  
  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          colorPalette: {
            type: Type.ARRAY,
            description: "A 5-color palette for the brand.",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "e.g., 'Primary Brand Blue'" },
                hex: { type: Type.STRING, description: "Hex code, e.g., '#FFFFFF'" },
                usage: { type: Type.STRING, description: "e.g., 'Primary call-to-action buttons'" }
              },
              required: ["name", "hex", "usage"]
            }
          },
          typography: {
            type: Type.OBJECT,
            description: "Google Font pairings for headers and body text.",
            properties: {
              headerFont: { type: Type.STRING, description: "Google Font for headers" },
              bodyFont: { type: Type.STRING, description: "Google Font for body text" }
            },
            required: ["headerFont", "bodyFont"]
          },
          logoPrompt: {
            type: Type.STRING,
            description: "A detailed, artistic prompt for generating the primary brand logo."
          },
          marksPrompts: {
            type: Type.ARRAY,
            description: "An array of 2 detailed prompts for generating secondary brand marks or icons.",
            items: {
              type: Type.STRING
            }
          },
          businessCardPrompt: {
            type: Type.STRING,
            description: "A detailed, artistic prompt for generating a realistic business card mockup."
          },
          letterheadPrompt: {
            type: Type.STRING,
            description: "A detailed, artistic prompt for generating a realistic letterhead mockup."
          }
        },
        required: ["colorPalette", "typography", "logoPrompt", "marksPrompts", "businessCardPrompt", "letterheadPrompt"]
      }
    }
  });

  const jsonText = response.text.trim();
  try {
    return JSON.parse(jsonText) as BrandConcepts;
  } catch (e) {
    console.error("Failed to parse JSON response:", jsonText);
    throw new Error("Received an invalid format from the AI. Please try again.");
  }
}

export async function generateImage(prompt: string): Promise<string> {
  const model = "imagen-4.0-generate-001";
  
  const response = await ai.models.generateImages({
    model,
    prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/png',
      aspectRatio: '1:1',
    },
  });

  if (response.generatedImages && response.generatedImages.length > 0) {
    return response.generatedImages[0].image.imageBytes;
  }
  
  throw new Error("Image generation failed. No images were returned.");
}
