import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable large JSON bodies for base64 image uploads
app.use(express.json({ limit: "20mb" }));

// Initialize Gemini SDK with User-Agent telemetry
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Please add it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_DEV",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Check if API key is configured
app.get("/api/config", (req, res) => {
  res.json({
    hasApiKey: !!apiKey,
  });
});

// Chat completion endpoint
app.post("/api/chat", async (req, res) => {
  const { messages, model = "gemini-3.5-flash", googleSearch = false } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Invalid messages array" });
  }

  try {
    const ai = getAiClient();

    // Map frontend messages to Gemini's content format
    const contents = messages.map((msg) => {
      const parts: any[] = [];

      // Add text part
      if (msg.text) {
        parts.push({ text: msg.text });
      }

      // Add image attachment part if present
      if (msg.attachment) {
        let base64Data = "";
        let mimeType = "";

        if (msg.attachment.startsWith("data:")) {
          const match = msg.attachment.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            mimeType = match[1];
            base64Data = match[2];
          }
        }

        if (base64Data && mimeType) {
          parts.push({
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          });
        }
      }

      // Default to empty text if neither is set
      if (parts.length === 0) {
        parts.push({ text: "" });
      }

      // Map roles to 'user' or 'model'
      const role = msg.sender === "user" ? "user" : "model";

      return {
        role: role,
        parts: parts,
      };
    });

    // Build model configuration
    const config: any = {
      systemInstruction: "You are Gemini, a helpful and high-fidelity AI assistant. Format your responses elegantly in clean markdown. Support bullet points, tables, bold text, and code blocks using ``` with syntax labels when appropriate.",
    };

    // Add Google Search grounding if requested
    if (googleSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    // Call the Gemini API
    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: config,
    });

    const replyText = response.text || "";

    // Extract grounding search metadata (sources) if present
    let sources: Array<{ title: string; url: string }> = [];
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (groundingChunks && Array.isArray(groundingChunks)) {
      groundingChunks.forEach((chunk: any) => {
        if (chunk.web && chunk.web.uri && chunk.web.title) {
          sources.push({
            title: chunk.web.title,
            url: chunk.web.uri,
          });
        }
      });
    }

    res.json({
      reply: replyText,
      sources: sources,
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: error.message || "An error occurred while calling the Gemini API",
    });
  }
});

// Setup Vite Dev server or production static serving
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Gemini AI Chat server running on http://localhost:${PORT}`);
  });
}

setupVite();
