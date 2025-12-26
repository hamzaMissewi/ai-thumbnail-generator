import React, { useState } from "react";
import {
  LoaderIcon,
  AlertTriangleIcon,
  ImageIcon,
  WandSparklesIcon,
} from "./icons";
import { ImageEditor } from "./ImageEditor";
import { Download, Copy, Check, Maximize2 } from "lucide-react";
import { Button } from "./ui/button";

interface GeneratedImageViewProps {
  originalImage: string | null;
  generatedImage: string | null;
  isLoading: boolean;
  error: string | null;
  isEditing: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onConfirmEdit: (maskBase64: string, prompt: string) => Promise<void>;
}

const LoadingState: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center">
    <LoaderIcon className="w-16 h-16 text-brand-primary animate-spin mb-4" />
    <h3 className="text-xl font-semibold text-text-primary">
      Working on it...
    </h3>
    <p className="text-text-secondary mt-2">
      The AI is thinking. This may take a moment!
    </p>
  </div>
);

const ErrorState: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex flex-col items-center justify-center h-full text-center bg-red-900/20 border border-red-500 rounded-lg p-4">
    <AlertTriangleIcon className="w-12 h-12 text-red-400 mb-4" />
    <h3 className="text-xl font-semibold text-red-300">Request Failed</h3>
    <p className="text-red-400 mt-2">{message}</p>
  </div>
);

const InitialState: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center">
    <ImageIcon className="w-20 h-20 text-base-300 mb-4" />
    <h3 className="text-xl font-semibold text-text-primary">
      Your generated thumbnail will appear here
    </h3>
    <p className="text-text-secondary mt-2">
      Fill out the form to get started.
    </p>
  </div>
);

export const GeneratedImageView: React.FC<GeneratedImageViewProps> = ({
  generatedImage,
  isLoading,
  error,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onConfirmEdit,
}) => {
  const renderContent = () => {
    if (isLoading) return <LoadingState />;
    if (error) return <ErrorState message={error} />;

    if (isEditing && generatedImage) {
      return (
        <ImageEditor
          imageSrc={generatedImage}
          onConfirm={onConfirmEdit}
          onCancel={onCancelEdit}
        />
      );
    }

    if (generatedImage) {
      return (
        <GeneratedImageDisplay
          generatedImage={generatedImage}
          onStartEdit={onStartEdit}
        />
      );
    }
    return <InitialState />;
  };

  return (
    <div className="w-full overflow-y-auto flex items-center justify-center min-h-[500px]">
      {renderContent()}
    </div>
  );
};

const GeneratedImageDisplay: React.FC<{
  generatedImage: string;
  onStartEdit: () => void;
}> = ({ generatedImage, onStartEdit }) => {
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `thumbnail-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    try {
      const response = await fetch(generatedImage);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy image:", err);
      // Fallback: copy image URL
      try {
        await navigator.clipboard.writeText(generatedImage);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (e) {
        console.error("Failed to copy URL:", e);
      }
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
    } else {
      setIsFullscreen(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-2">
        <h2 className="text-2xl font-semibold text-text-primary">Result</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={handleDownload}
            size="sm"
            variant="outline"
            className="bg-base-300 border-base-400 text-text-primary hover:bg-base-400 hover:text-brand-primary"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
          <Button
            onClick={handleCopy}
            size="sm"
            variant="outline"
            className="bg-base-300 border-base-400 text-text-primary hover:bg-base-400 hover:text-brand-primary"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </>
            )}
          </Button>
          <Button
            onClick={onStartEdit}
            size="sm"
            className="bg-gradient-to-r from-brand-primary to-brand-secondary hover:opacity-90 text-white"
          >
            <WandSparklesIcon className="w-4 h-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>
      <div className="relative group aspect-video rounded-lg overflow-hidden shadow-2xl bg-base-100 border-2 border-base-300">
        <img
          src={generatedImage}
          alt="Generated Thumbnail"
          className="w-full h-full object-contain transition-transform duration-300"
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <Button
            onClick={toggleFullscreen}
            size="sm"
            variant="outline"
            className="bg-base-200/90 border-base-300 text-text-primary hover:bg-base-300"
          >
            <Maximize2 className="w-4 h-4 mr-2" />
            View Full
          </Button>
        </div>
      </div>
      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setIsFullscreen(false)}
        >
          <div className="relative max-w-7xl max-h-[90vh] w-full h-full flex items-center justify-center">
            <img
              src={generatedImage}
              alt="Generated Thumbnail - Fullscreen"
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <Button
              onClick={() => setIsFullscreen(false)}
              size="sm"
              variant="outline"
              className="absolute top-4 right-4 bg-base-200/90 border-base-300 text-text-primary hover:bg-base-300"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
