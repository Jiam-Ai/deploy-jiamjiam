import { GoogleGenAI, Modality } from "@google/genai";
import type { ChatMessage, ImageContent } from '../types';

const getApiKey = () => (typeof process !== 'undefined' && process.env && process.env.API_KEY) ? process.env.API_KEY : '';

// We export this for legacy support, but internal methods should use getApiKey() or process.env.API_KEY
export const apiKey = getApiKey();

const textModel = 'gemini-2.5-flash';
const visionModel = 'gemini-2.5-flash-image';
const videoModel = 'veo-3.1-fast-generate-preview';


const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
        };
        reader.onerror = error => reject(error);
    });
};

const base64ToBlob = async (base64: string, mimeType: string): Promise<Blob> => {
    const res = await fetch(`data:${mimeType};base64,${base64}`);
    return res.blob();
};


export const geminiService = {
  getChatResponseStream: async function (
    contents: any[],
    systemInstruction: string,
    tools: any[],
    isThinkingModeEnabled: boolean
  ): Promise<AsyncIterable<any>> {
    try {
        const ai = new GoogleGenAI({ apiKey: getApiKey() || '' });
        
        const config: any = {
            systemInstruction: systemInstruction,
        };
        
        if (isThinkingModeEnabled) {
             // Allocate a larger budget for more complex reasoning when the user enables this mode.
             config.thinkingConfig = { thinkingBudget: 16384 };
        } 

        // Configure Tools
        const toolsConfig = [...tools];
        const hasSearch = toolsConfig.some(t => t.googleSearch);
        
        if (!hasSearch) {
             toolsConfig.push({ googleSearch: {} });
        }

        config.tools = toolsConfig;

        return await ai.models.generateContentStream({
            model: textModel,
            contents: contents,
            config: config,
        });

    } catch (error: any) {
        console.error("Error getting streaming response from Gemini:", error);
        const errorMessage = error.message || error.toString();
        throw new Error(`Gemini API Error: ${errorMessage}`);
    }
  },

  editImage: async (prompt: string, imageFile: File): Promise<{ text?: string; image?: ImageContent }> => {
    try {
        const ai = new GoogleGenAI({ apiKey: getApiKey() || '' });
        const base64Data = await fileToBase64(imageFile);

        const imagePart = {
            inlineData: {
                mimeType: imageFile.type,
                data: base64Data,
            },
        };

        const textPart = {
            text: prompt,
        };

        const response = await ai.models.generateContent({
            model: visionModel,
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const result: { text?: string; image?: ImageContent } = {};
        
        if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
            for (const part of response.candidates[0].content.parts) {
                if (part.text) {
                    result.text = part.text;
                } else if (part.inlineData) {
                    const blob = await base64ToBlob(part.inlineData.data, part.inlineData.mimeType);
                    result.image = {
                        blobUrl: URL.createObjectURL(blob),
                        apiName: 'Jiam Edit',
                        apiUrl: '',
                    };
                }
            }
        }
        
        if (!result.text && !result.image) {
            throw new Error("The AI did not return a valid response.");
        }

        return result;

    } catch (error: any) {
        console.error("Error editing image with Gemini:", error);
        const errorMessage = error.message || error.toString();
        throw new Error(`Image Edit Error: ${errorMessage}`);
    }
  },

  generateVideo: async (prompt: string, config: { aspectRatio?: '16:9' | '9:16', resolution?: '720p' | '1080p' } = {}): Promise<any> => {
    try {
        const ai = new GoogleGenAI({ apiKey: getApiKey() || '' });
        const operation = await ai.models.generateVideos({
            model: videoModel,
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: config.resolution || '720p',
                aspectRatio: config.aspectRatio || '16:9'
            },
        });
        return operation;
    } catch (error: any) {
        console.error("Error initiating video generation with Gemini:", error);
        const errorMessage = error.message || error.toString();

        // Specific handling for Veo model access error
        if (errorMessage.includes("Requested entity was not found") || errorMessage.includes("404")) {
             if (typeof window !== 'undefined' && (window as any).aistudio) {
                 try {
                     await (window as any).aistudio.openSelectKey();
                     throw new Error("API Key updated. Please try your video request again.");
                 } catch (e) {
                     // User cancelled or other issue
                 }
             }
             throw new Error("Access Denied: Please select a paid API Key with Veo model access.");
        }

        throw new Error(`Video Generation Error: ${errorMessage}`);
    }
  },

  checkVideoStatus: async (operation: any): Promise<any> => {
      try {
          const ai = new GoogleGenAI({ apiKey: getApiKey() || '' });
          return await ai.operations.getVideosOperation({ operation: operation });
      } catch (error) {
          console.error("Error checking video status:", error);
          // Don't throw here, as polling failures should be handled gracefully
          return operation; // Return original operation to allow retries
      }
  },
};