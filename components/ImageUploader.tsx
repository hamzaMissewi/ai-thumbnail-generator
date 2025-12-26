import React, { useRef, useCallback, useState } from "react";
import { UploadCloudIcon, XIcon } from "./icons";

interface ImageUploaderProps {
  onImageSelect: (file: File) => void;
  previewUrl: string | null;
}

// Optimize image: compress and validate
const optimizeImage = (
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.85
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = width * ratio;
          height = height * ratio;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Failed to compress image"));
              return;
            }
            const optimizedFile = new File([blob], file.name, {
              type: file.type,
            });
            resolve(optimizedFile);
          },
          file.type,
          quality
        );
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
};

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImageSelect,
  previewUrl,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!validTypes.includes(file.type)) {
      alert("Please upload a PNG, JPG, or WEBP image.");
      return;
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      alert("Image is too large. Please upload an image smaller than 10MB.");
      return;
    }

    setIsProcessing(true);
    try {
      // Optimize image if it's large
      const optimizedFile =
        file.size > 2 * 1024 * 1024 // 2MB
          ? await optimizeImage(file)
          : file;
      onImageSelect(optimizedFile);
    } catch (error) {
      console.error("Error processing image:", error);
      alert("Failed to process image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Create a proper removal signal
    const emptyFile = new File([""], "empty", { type: "application/octet-stream" });
    onImageSelect(emptyFile);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      {previewUrl ? (
        <div className="relative group aspect-video rounded-lg overflow-hidden">
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full h-full object-cover"
            loading="lazy"
            decoding="async"
          />
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleRemoveImage}
              className="p-2 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
              aria-label="Remove image"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={handleUploadClick}
          className={`aspect-video w-full border-2 border-dashed border-base-300 rounded-lg flex flex-col items-center justify-center text-center transition-colors ${
            isProcessing
              ? "opacity-50 cursor-wait"
              : "cursor-pointer hover:border-brand-primary hover:bg-base-100/50"
          }`}
        >
          <UploadCloudIcon
            className={`w-12 h-12 text-text-secondary mb-2 ${
              isProcessing ? "animate-pulse" : ""
            }`}
          />
          <p className="font-semibold text-text-primary">
            {isProcessing ? "Processing image..." : "Click to upload"}
          </p>
          <p className="text-sm text-text-secondary">
            PNG, JPG, or WEBP (max 10MB)
          </p>
        </div>
      )}
    </div>
  );
};
