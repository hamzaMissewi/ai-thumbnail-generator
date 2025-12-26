import React, { useState, useCallback, useEffect } from "react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from "@clerk/clerk-react";
import { ImageUploader } from "./components/ImageUploader";
import { GeneratedImageView } from "./components/GeneratedImageView";
import { Button } from "./components/Button";
import {
  generateThumbnail,
  editThumbnail,
  AIModel,
  getAvailableModels,
} from "./services/aiService";
import {
  ensureTableExists,
  saveThumbnailMetadata,
  insertUser,
} from "./services/databaseService";
import {
  UploadCloudIcon,
  TextQuoteIcon,
  WandSparklesIcon,
  PersonStandingIcon,
  MountainIcon,
} from "./components/icons";
import { StyleSelector } from "./components/StyleSelector";
import { TextStyleSelector } from "./components/TextStyleSelector";
import { ModelSelector } from "./components/ModelSelector";
import { ItemsDropdownMenu } from "./components/ItemsDropdownMenu";
import { personalMenuItems } from "./lib/constants";
import { Code2, Sparkles } from "lucide-react";

interface ImageFile {
  file: File;
  base64: string;
}

const App: React.FC = () => {
  const { user, isSignedIn } = useUser();
  const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
  const [overlayText, setOverlayText] = useState<string>("");
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [selectedExpression, setSelectedExpression] = useState<string>("None");
  const [characterAction, setCharacterAction] = useState<string>("");
  const [backgroundDescription, setBackgroundDescription] =
    useState<string>("");
  const [textStyle, setTextStyle] = useState<string>("Bold & Punchy");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [dbInitialized, setDbInitialized] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<AIModel>("gemini");

  useEffect(() => {
    const initializeDb = async () => {
      try {
        await ensureTableExists();
        setDbInitialized(true);
      } catch (e) {
        console.error("Failed to initialize database:", e);
        setError(
          "Failed to connect to the database. Check MCP server configuration."
        );
        // Still set dbInitialized to true so the app works
        setDbInitialized(true);
      }
    };
    initializeDb();

    // Set default model to first available
    const availableModels = getAvailableModels();
    if (availableModels.length > 0) {
      setSelectedModel(availableModels[0]);
    }
  }, []);

  // Effect to insert user into the database upon sign-in and DB initialization
  useEffect(() => {
    if (
      dbInitialized &&
      isSignedIn &&
      user &&
      user.id &&
      user.primaryEmailAddress
    ) {
      const userEmail = user.primaryEmailAddress.emailAddress;
      if (userEmail) {
        insertUser({ id: user.id, email: userEmail }).catch((e) =>
          console.error("Failed to insert user:", e)
        );
      }
    }
  }, [dbInitialized, isSignedIn, user]);

  const handleImageSelect = useCallback((file: File) => {
    // Check if this is a removal signal (empty file)
    if (!file || file.size === 0) {
      setOriginalImage(null);
      setGeneratedImage(null);
      setIsEditing(false);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage({
        file,
        base64: reader.result as string,
      });
      setGeneratedImage(null);
      setIsEditing(false);
    };
    reader.onerror = () => {
      setError("Failed to read the image file.");
    };
    reader.readAsDataURL(file);
  }, []);

  const handleGenerateClick = async () => {
    if (!originalImage) {
      setError("Please upload an image first.");
      return;
    }
    if (!selectedStyle) {
      setError("Please select a style for the thumbnail.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    setIsEditing(false);

    if (!dbInitialized) {
      setError("Database is not initialized yet. Please wait.");
      setIsLoading(false);
      return;
    }

    try {
      const { base64, file } = originalImage;
      const base64Data = base64.split(",")[1];

      const { imageData, metadata } = await generateThumbnail(selectedModel, {
        base64ImageData: base64Data,
        mimeType: file.type,
        style: selectedStyle,
        expression: selectedExpression,
        overlayText: overlayText,
        textStyle: textStyle,
        characterAction: characterAction,
        background: backgroundDescription,
      });

      // Save metadata to the local SQL-like database when the user is logged in
      if (isSignedIn && user) {
        const thumbnailId = await saveThumbnailMetadata({
          ...metadata,
          userId: user.id,
        });
        console.log(`Thumbnail metadata saved with ID: ${thumbnailId}`);
      }

      setGeneratedImage(`data:${file.type};base64,${imageData}`);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "An unknown error occurred during generation."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmEdit = async (maskBase64: string, editPrompt: string) => {
    if (!generatedImage) {
      setError("No generated image to edit.");
      return;
    }
    if (!editPrompt.trim()) {
      setError("Please provide an edit description.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const originalMimeType = generatedImage.split(";")[0].split(":")[1];
      const originalBase64Data = generatedImage.split(",")[1];
      const maskBase64Data = maskBase64.split(",")[1];

      const result = await editThumbnail(selectedModel, {
        base64Original: originalBase64Data,
        mimeType: originalMimeType,
        base64Mask: maskBase64Data,
        prompt: editPrompt,
      });
      setGeneratedImage(`data:${originalMimeType};base64,${result}`);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "An unknown error occurred during editing."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const isGenerateDisabled =
    isLoading || !originalImage || !selectedStyle || !dbInitialized;

  return (
    <div className="bg-base-100 min-h-screen text-text-primary font-sans antialiased">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex justify-between items-center mb-4">
            <div className="flex-1 flex justify-start items-center">
              <ItemsDropdownMenu
                menuText="Links"
                showIcon={true}
                menuItems={personalMenuItems}
              />
            </div>
            <div className="flex justify-end items-center gap-3">
              <SignedOut>
                <div className="clerk-sign-in-wrapper">
                  <SignInButton mode="modal" />
                </div>
                <div className="bg-gradient-to-r from-brand-primary to-brand-secondary text-white px-4 py-2 rounded-md font-bold">
                  {/* className="clerk-sign-up-wrapper" */}
                  <SignUpButton mode="modal" />
                </div>
              </SignedOut>
              <SignedIn>
                <div className="[&_.cl-userButtonBox]:w-12 [&_.cl-userButtonBox]:h-12 [&_.cl-userButtonTrigger]:w-12 [&_.cl-userButtonTrigger]:h-12 [&_.cl-avatarBox]:w-12 [&_.cl-avatarBox]:h-12 [&_.cl-avatarImage]:w-12 [&_.cl-avatarImage]:h-12">
                  <UserButton
                    afterSignOutUrl="/"
                    appearance={{
                      elements: {
                        avatarBox: "w-12 h-12",
                        userButtonTrigger: "w-12 h-12",
                        userButtonBox: "w-12 h-12",
                      },
                    }}
                  />
                  {/* <div className="clerk-user-button-wrapper">
                    <UserButton afterSignOutUrl="/" />
                  </div> */}
                </div>
              </SignedIn>
            </div>
          </div>
          <div className="space-y-4 mt-8">
            <div className="flex flex-col items-center gap-4">
              {/* Full Stack Developer Badge */}
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-base-200 to-base-300 border border-base-400 shadow-lg backdrop-blur-sm">
                <Code2 className="w-4 h-4 text-brand-primary animate-pulse" />
                <span className="text-xs md:text-sm font-semibold text-text-primary uppercase tracking-wider">
                  Full Stack Developer
                </span>
                <Code2 className="w-4 h-4 text-brand-secondary animate-pulse" />
              </div>
              {/* Main Title */}
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-center leading-tight">
                <a
                  href="https://www.notion.so/Linkedin-Hamza-Mswi-Full-Stack-Developer-2bbebd8ecaf180f6b39fde3a617f7807"
                  target="_blank"
                  rel="noopener noreferrer"
                  // from-brand-primary via-[#00ff99] to-brand-secondary
                  className="bg-clip-text hover:text-transparent hover:bg-gradient-to-r text-white hover:from-brand-secondary hover:via-brand-primary hover:to-[#00ff99] transition-all duration-500 inline-block hover:scale-105 transform hover:border-b border-white pb-2 hover:border-brand-primary"
                >
                  Hamza M.
                </a>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary ml-2 md:ml-4">
                  AI Thumbnail Generator
                </span>
              </h1>
              {/* Subtitle with Sparkles */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-text-secondary max-w-2xl">
                <Sparkles className="w-4 h-4 text-brand-primary flex-shrink-0" />
                <p className="text-base md:text-lg text-center">
                  Create stunning thumbnails in seconds with the power of{" "}
                  <span className="text-brand-primary font-semibold bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
                    Gemini AI
                  </span>
                </p>
                <Sparkles className="w-4 h-4 text-brand-secondary flex-shrink-0" />
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-base-200 p-6 rounded-2xl shadow-lg flex flex-col gap-6">
            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-3">
                <UploadCloudIcon className="w-7 h-7 text-brand-primary" />
                1. Upload Your Image
              </h2>
              <ImageUploader
                onImageSelect={handleImageSelect}
                previewUrl={originalImage?.base64 ?? null}
              />
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-3">
                <WandSparklesIcon className="w-7 h-7 text-brand-primary" />
                2. Choose AI Model & Style
              </h2>
              <div className="mb-4">
                <ModelSelector
                  selectedModel={selectedModel}
                  onModelChange={setSelectedModel}
                />
              </div>
              <StyleSelector
                selectedStyle={selectedStyle}
                onStyleChange={setSelectedStyle}
                selectedExpression={selectedExpression}
                onExpressionChange={setSelectedExpression}
              />
            </section>

            <section className="flex flex-col gap-4">
              <h2 className="text-2xl font-semibold flex items-center gap-3">
                <PersonStandingIcon className="w-7 h-7 text-brand-primary" />
                3. Describe the Details
              </h2>
              <div>
                <label
                  htmlFor="character-action"
                  className="block text-lg font-medium text-text-primary mb-2"
                >
                  Character Action
                </label>
                <input
                  id="character-action"
                  type="text"
                  value={characterAction}
                  onChange={(e) => setCharacterAction(e.target.value)}
                  placeholder="e.g., 'holding a glowing orb', 'pointing at the screen'"
                  className="w-full p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200"
                />
              </div>
              <div>
                <label
                  htmlFor="background-desc"
                  className="block text-lg font-medium text-text-primary mb-2"
                >
                  Background Description
                </label>
                <input
                  id="background-desc"
                  type="text"
                  value={backgroundDescription}
                  onChange={(e) => setBackgroundDescription(e.target.value)}
                  placeholder="e.g., 'a futuristic cityscape at night', 'a magical forest'"
                  className="w-full p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200"
                />
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-3">
                <TextQuoteIcon className="w-7 h-7 text-brand-primary" />
                4. Add Text & Style
              </h2>
              <div className="flex flex-col gap-4">
                <input
                  type="text"
                  value={overlayText}
                  onChange={(e) => setOverlayText(e.target.value)}
                  placeholder="e.g., 'My Epic Adventure!'"
                  className="w-full p-3 bg-base-300 border-2 border-transparent focus:border-brand-primary focus:ring-0 rounded-lg transition-colors duration-200"
                  aria-label="Text to display on thumbnail"
                />
                <TextStyleSelector
                  selectedStyle={textStyle}
                  onStyleChange={setTextStyle}
                />
              </div>
            </section>

            <Button
              onClick={handleGenerateClick}
              disabled={isGenerateDisabled}
              isLoading={isLoading}
            >
              Generate Thumbnail
            </Button>
          </div>

          <div className="bg-base-200 p-6 rounded-2xl shadow-lg border border-base-300">
            <div className="mb-4">
              <h2 className="text-2xl font-semibold flex items-center gap-3 text-text-primary">
                <MountainIcon className="w-7 h-7 text-brand-primary" />
                Generated Thumbnail
              </h2>
              <p className="text-text-secondary mt-1 text-sm">
                Your AI-generated thumbnail will appear here
              </p>
            </div>
            <GeneratedImageView
              originalImage={originalImage?.base64 ?? null}
              generatedImage={generatedImage}
              isLoading={isLoading}
              error={error}
              isEditing={isEditing}
              onStartEdit={() => setIsEditing(true)}
              onCancelEdit={() => setIsEditing(false)}
              onConfirmEdit={handleConfirmEdit}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
