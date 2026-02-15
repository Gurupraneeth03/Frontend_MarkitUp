
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

// Always initialize GoogleGenAI with the direct process.env.API_KEY string
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateProductDescription = async (
  productInfo: string, 
  images: string[], 
  language: string
): Promise<string> => {
  const ai = getAI();
  // Using gemini-3-pro-preview for complex e-commerce copywriting reasoning tasks
  const model = 'gemini-3-pro-preview';
  
  const parts = [
    { text: `You are an expert e-commerce copywriter. Analyze this product and generate three distinct versions of descriptions in ${language}:
    1. SIMPLE: A concise, catchy summary for quick reading.
    2. PROFESSIONAL: A detailed, trust-building description focusing on quality and specs.
    3. SEO OPTIMIZED: A version rich with relevant keywords to rank better on marketplaces like Amazon or Etsy.
    
    Format each clearly with headers and bullet points.` },
    { text: `Context provided by user: ${productInfo}` },
    ...images.map(img => ({
      inlineData: {
        mimeType: "image/jpeg",
        data: img.split(',')[1]
      }
    }))
  ];

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
  });

  // Extract text content directly from the .text property
  return response.text || "Failed to generate description.";
};

export const enhanceProductImage = async (base64Image: string): Promise<string | undefined> => {
  const ai = getAI();
  const model = 'gemini-2.5-flash-image';
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
        { text: "Please enhance this product photo for a professional marketplace listing. Adjust lighting, sharpen the subject, and provide a high-quality product-focused version." }
      ]
    }
  });

  // Iterating through parts safely to find the image part
  const candidates = response.candidates;
  if (candidates && candidates.length > 0) {
    const parts = candidates[0].content.parts;
    for (const part of parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  return undefined;
};

export const performPriceAnalysis = async (
  productName: string, 
  category: string
): Promise<{ text: string, links: { title: string, uri: string }[] }> => {
  const ai = getAI();
  // Using gemini-3-pro-preview for research and advanced market reasoning
  const model = 'gemini-3-pro-preview';

  const response = await ai.models.generateContent({
    model,
    contents: `Search for the current market price range for "${productName}" in the "${category}" category on major retail sites. 
    Provide a detailed breakdown of competitor prices and a recommended selling price range for a new seller to be competitive.`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text || "No analysis available.";
  // Extract website URLs from groundingChunks as required by Google Search grounding rules
  const links = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || "Reference Source",
    uri: chunk.web?.uri || "#"
  })) || [];

  return { text, links };
};
