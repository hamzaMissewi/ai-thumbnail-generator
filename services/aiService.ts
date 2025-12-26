// AI Service abstraction layer for multiple providers
export type AIModel = "gemini" | "huggingface" | "replicate";

export interface GenerateThumbnailParams {
  base64ImageData: string;
  mimeType: string;
  style: string | null;
  expression: string;
  overlayText: string;
  textStyle: string;
  characterAction: string;
  background: string;
}

export interface GenerateThumbnailResult {
  imageData: string;
  metadata: {
    prompt: string;
    style: string | null;
    expression: string;
    overlayText: string;
    textStyle: string;
    characterAction: string;
    background: string;
    model: string;
  };
}

export interface EditThumbnailParams {
  base64Original: string;
  mimeType: string;
  base64Mask: string;
  prompt: string;
}

// Import provider implementations
import {
  generateThumbnail as generateGemini,
  editThumbnail as editGemini,
} from "./geminiService";
import {
  generateThumbnail as generateHuggingFace,
  editThumbnail as editHuggingFace,
} from "./huggingFaceService";
import {
  generateThumbnail as generateReplicate,
  editThumbnail as editReplicate,
} from "./replicateService";

export async function generateThumbnail(
  model: AIModel,
  params: GenerateThumbnailParams
): Promise<GenerateThumbnailResult> {
  switch (model) {
    case "gemini":
      return generateGemini(
        params.base64ImageData,
        params.mimeType,
        params.style,
        params.expression,
        params.overlayText,
        params.textStyle,
        params.characterAction,
        params.background
      );
    case "huggingface":
      return generateHuggingFace(
        params.base64ImageData,
        params.mimeType,
        params.style,
        params.expression,
        params.overlayText,
        params.textStyle,
        params.characterAction,
        params.background
      );
    case "replicate":
      return generateReplicate(
        params.base64ImageData,
        params.mimeType,
        params.style,
        params.expression,
        params.overlayText,
        params.textStyle,
        params.characterAction,
        params.background
      );
    default:
      throw new Error(`Unsupported model: ${model}`);
  }
}

export async function editThumbnail(
  model: AIModel,
  params: EditThumbnailParams
): Promise<string> {
  switch (model) {
    case "gemini":
      return editGemini(
        params.base64Original,
        params.mimeType,
        params.base64Mask,
        params.prompt
      );
    case "huggingface":
      return editHuggingFace(
        params.base64Original,
        params.mimeType,
        params.base64Mask,
        params.prompt
      );
    case "replicate":
      return editReplicate(
        params.base64Original,
        params.mimeType,
        params.base64Mask,
        params.prompt
      );
    default:
      throw new Error(`Unsupported model: ${model}`);
  }
}

export function getAvailableModels(): AIModel[] {
  const models: AIModel[] = import.meta.env.VITE_HUGGINGFACE_API_KEY
    ? ["huggingface"]
    : ["gemini"];

  if (import.meta.env.VITE_GEMINI_API_KEY) {
    models.push("gemini");
  }
  // Check if Hugging Face API key is available
  // if (import.meta.env.VITE_HUGGINGFACE_API_KEY) {
  //   models.push("huggingface");
  // }

  // Check if Replicate API key is available
  if (import.meta.env.VITE_REPLICATE_API_KEY) {
    models.push("replicate");
  }

  return models;
}

export function getModelDisplayName(model: AIModel): string {
  const names: Record<AIModel, string> = {
    gemini: "Google Gemini 2.5 Flash",
    huggingface: "Hugging Face (Free)",
    replicate: "Replicate",
  };
  return names[model];
}
