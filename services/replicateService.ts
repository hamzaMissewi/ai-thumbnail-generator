// Replicate API service (has free tier)
// Note: Replicate offers free credits but requires API key

const REPLICATE_MODEL_OWNER = "stability-ai";
const REPLICATE_MODEL_NAME = "sdxl";

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function pollPrediction(
  id: string,
  apiKey: string,
  maxAttempts = 20,
  intervalMs = 1000
): Promise<any> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const res = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      throw new Error(
        `Replicate polling failed with status ${
          res.status
        }: ${await res.text()}`
      );
    }

    const data = await res.json();

    if (data.status === "succeeded" || data.status === "failed") {
      return data;
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error("Replicate prediction polling timed out.");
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
  const proxyUrl = import.meta.env.VITE_REPLICATE_PROXY_URL;
  if (!proxyUrl) {
    throw new Error(
      "Replicate cannot be called directly from the browser due to CORS. " +
        "Please configure a proxy endpoint URL in VITE_REPLICATE_PROXY_URL."
    );
  }

  let prompt = `Create an eye-catching YouTube thumbnail using the provided image as a base.`;

  if (style) {
    prompt += ` The overall style should be "${style}".`;
  }

  if (characterAction) {
    prompt += ` In the image, the main person should be depicted as: "${characterAction}".`;
  }

  if (expression && expression !== "None") {
    prompt += ` The person's facial expression should be clearly ${expression.toLowerCase()}.`;
  }

  if (background) {
    prompt += ` The background should be replaced with: "${background}". Make this new background blend seamlessly with the person.`;
  }

  if (overlayText) {
    prompt += ` Add the following text prominently on the thumbnail: "${overlayText}". The text should have a "${textStyle}" style. Ensure it is highly readable and visually appealing.`;
  }

  prompt += ` The final image should be vibrant, high-contrast, and professional to maximize clicks. Do not change the aspect ratio of the original image.`;

  const metadata = {
    prompt,
    style,
    expression,
    overlayText,
    textStyle,
    characterAction,
    background,
    model: "replicate",
  };

  // Prépare l'image (toujours envoyée en data URL à ton proxy)
  const imageInput = base64ImageData.startsWith("data:")
    ? base64ImageData
    : `data:${mimeType};base64,${base64ImageData}`;

  try {
    const res = await fetch(proxyUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: imageInput,
        prompt,
        style,
        expression,
        overlayText,
        textStyle,
        characterAction,
        background,
      }),
    });

    if (!res.ok) {
      const txt = await res.text();
      console.error("Replicate proxy error:", res.status, txt);
      throw new Error(
        "Failed to generate thumbnail with Replicate (proxy error)."
      );
    }

    const json = (await res.json()) as { imageBase64?: string };
    if (!json.imageBase64) {
      console.error("Replicate proxy response missing imageBase64:", json);
      throw new Error("Invalid response from Replicate proxy.");
    }

    return {
      imageData: json.imageBase64,
      metadata,
    };
  } catch (error) {
    console.error("Error calling Replicate proxy:", error);
    throw new Error(
      "Failed to generate thumbnail with Replicate. Please try again."
    );
  }
}

export async function editThumbnail(
  base64Original: string,
  mimeType: string,
  base64Mask: string,
  prompt: string
): Promise<string> {
  // Editing via Replicate is not yet implemented.
  // Keep the existing behavior (explicit error) so the UI can handle it.
  throw new Error("Replicate image editing is not yet implemented.");
}
