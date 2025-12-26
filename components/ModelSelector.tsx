import React from "react";
import {
  AIModel,
  getAvailableModels,
  getModelDisplayName,
} from "../services/aiService";

interface ModelSelectorProps {
  selectedModel: AIModel;
  onModelChange: (model: AIModel) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onModelChange,
}) => {
  const availableModels = getAvailableModels();

  if (availableModels.length <= 1) {
    return null; // Don't show selector if only one model available
  }

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor="model-selector"
        className="block text-lg font-medium text-text-primary"
      >
        AI Model
      </label>
      <select
        id="model-selector"
        value={selectedModel}
        onChange={(e) => onModelChange(e.target.value as AIModel)}
        className="w-full p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200"
        aria-label="Select AI model"
      >
        {availableModels.map((model) => (
          <option key={model} value={model}>
            {getModelDisplayName(model)}
          </option>
        ))}
      </select>
      <p className="text-sm text-text-secondary">
        {selectedModel === "gemini" && "Fast and high-quality image generation"}
        {selectedModel === "huggingface" &&
          "Free tier available with rate limits"}
        {selectedModel === "replicate" && "Free credits available"}
      </p>
    </div>
  );
};
