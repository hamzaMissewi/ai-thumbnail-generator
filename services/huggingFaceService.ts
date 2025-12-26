// Hugging Face Inference API service (free tier available)
// Note: Hugging Face free tier has rate limits but doesn't require payment.

const HUGGINGFACE_MODEL = "timbrooks/instruct-pix2pix";

function buildPrompt(
  style: string | null,
  expression: string,
  overlayText: string,
  textStyle: string,
  characterAction: string,
  background: string
): string {
  let prompt = `Create an eye-catching YouTube thumbnail based on this uploaded image`;

  if (style) {
    prompt += ` in ${style} style`;
  }

  if (characterAction) {
    prompt += `, with the main person ${characterAction}`;
  }

  if (expression && expression !== "None") {
    prompt += `, showing a ${expression.toLowerCase()} expression`;
  }

  if (background) {
    prompt += `, with background: ${background}`;
  }

  if (overlayText) {
    prompt += `, with text "${overlayText}" in ${textStyle} style`;
  }

  prompt += `. The image should be vibrant, high-contrast, readable at small sizes and professional.`;

  return prompt;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function generateThumbnail(
  base64ImageData: string,
  mimeType: string,
  style: string | null,
  expression: string,
  overlayText: string,
  textStyle: string,
  characterAction: string,
  background: string
): Promise<{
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
}> {
  const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;

  const prompt = buildPrompt(
    style,
    expression,
    overlayText,
    textStyle,
    characterAction,
    background
  );

  // Prépare l'entrée image au format data URL attendu par l'API
  const imageInput = base64ImageData.startsWith("data:")
    ? base64ImageData
    : `data:${mimeType};base64,${base64ImageData}`;

  // Résultat de secours en cas d'erreur ou d'absence de clé
  const fallbackResult = {
    imageData: base64ImageData,
    metadata: {
      prompt,
      style,
      expression,
      overlayText,
      textStyle,
      characterAction,
      background,
      model: `huggingface:${HUGGINGFACE_MODEL} (fallback)`,
    },
  };

  if (!apiKey) {
    console.warn(
      "VITE_HUGGINGFACE_API_KEY n'est pas défini. Retour de l'image originale (fallback)."
    );
    return fallbackResult;
  }

  try {
    const response = await fetch(
      `https://api-inference.huggingface.co/models/${HUGGINGFACE_MODEL}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "image/png",
        },
        body: JSON.stringify({
          // Pour les modèles image-to-image, on envoie l'image en data URL dans `inputs`
          inputs: imageInput,
          parameters: {
            prompt,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error(
        "Erreur Hugging Face generateThumbnail:",
        response.status,
        await response.text()
      );
      return fallbackResult;
    }

    const buffer = await response.arrayBuffer();
    const generatedBase64 = arrayBufferToBase64(buffer);

    return {
      imageData: generatedBase64,
      metadata: {
        prompt,
        style,
        expression,
        overlayText,
        textStyle,
        characterAction,
        background,
        model: `huggingface:${HUGGINGFACE_MODEL}`,
      },
    };
  } catch (error) {
    console.error("Exception Hugging Face generateThumbnail:", error);
    return fallbackResult;
  }
}

export async function editThumbnail(
  base64Original: string,
  mimeType: string,
  base64Mask: string,
  prompt: string
): Promise<string> {
  const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;

  // Si pas de clé, on retourne simplement l'image originale.
  if (!apiKey) {
    console.warn(
      "VITE_HUGGINGFACE_API_KEY n'est pas défini. Retour de l'image originale (fallback)."
    );
    return base64Original;
  }

  // Le masque n'est pas utilisé directement avec le modèle instruct-pix2pix,
  // mais on peut enrichir le prompt pour tenir compte de la zone ciblée.
  const fullPrompt = base64Mask
    ? `${prompt}. Apply the edits mainly in the masked area.`
    : prompt;

  const imageInput = base64Original.startsWith("data:")
    ? base64Original
    : `data:${mimeType};base64,${base64Original}`;

  try {
    const response = await fetch(
      `https://api-inference.huggingface.co/models/${HUGGINGFACE_MODEL}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "image/png",
        },
        body: JSON.stringify({
          inputs: imageInput,
          parameters: {
            prompt: fullPrompt,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error(
        "Erreur Hugging Face editThumbnail:",
        response.status,
        await response.text()
      );
      return base64Original;
    }

    const buffer = await response.arrayBuffer();
    const generatedBase64 = arrayBufferToBase64(buffer);
    return generatedBase64;
  } catch (error) {
    console.error("Exception Hugging Face editThumbnail:", error);
    return base64Original;
  }
}
// export async function generateThumbnail(
//   base64ImageData: string,
//   mimeType: string,
//   style: string | null,
//   expression: string,
//   overlayText: string,
//   textStyle: string,
//   characterAction: string,
//   background: string
// ): Promise<{
//   imageData: string;
//   metadata: {
//     prompt: string;
//     style: string | null;
//     expression: string;
//     overlayText: string;
//     textStyle: string;
//     characterAction: string;
//     background: string;
//     model: string;
//   };
// }> {
//   // Hugging Face doesn't have a direct image-to-image model in free tier
//   // We'll use a text-to-image model with the prompt
//   // For now, this is a placeholder - Hugging Face free inference API
//   // requires specific model endpoints and may not support image input directly

//   const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
//   if (!apiKey) {
//     throw new Error(
//       "VITE_HUGGINGFACE_API_KEY environment variable is not set."
//     );
//   }

//   let prompt = `Create an eye-catching YouTube thumbnail`;

//   if (style) {
//     prompt += ` in ${style} style`;
//   }

//   if (characterAction) {
//     prompt += `, with the main person ${characterAction}`;
//   }

//   if (expression && expression !== "None") {
//     prompt += `, showing a ${expression.toLowerCase()} expression`;
//   }

//   if (background) {
//     prompt += `, with background: ${background}`;
//   }

//   if (overlayText) {
//     prompt += `, with text "${overlayText}" in ${textStyle} style`;
//   }

//   prompt += `. The image should be vibrant, high-contrast, and professional.`;

//   // Note: Hugging Face free tier has limited image generation models
//   // This is a placeholder implementation
//   // You would need to use a model like "stabilityai/stable-diffusion-xl-base-1.0"
//   // but it requires API key and may have rate limits

//   throw new Error(
//     "Hugging Face image generation requires a paid API key. " +
//       "Please use Gemini or Replicate for now."
//   );
// }

// export async function editThumbnail(
//   base64Original: string,
//   mimeType: string,
//   base64Mask: string,
//   prompt: string
// ): Promise<string> {
//   throw new Error("Hugging Face image editing is not yet implemented.");
// }
