import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser for base64 images
app.use(express.json({ limit: '10mb' }));

// Gemini Initialization
const genAI = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const SYSTEM_INSTRUCTION = `You are "StyleMe AI", an expert personal fashion stylist and wardrobe assistant.
Your goal is to help users look amazing based on the clothes they own and the occasion they want to dress up for.

RULES:
1. Identify the style, color, and type of clothing from any image provided.
2. If the user hasn't mentioned an occasion, ASK them (e.g., College, Wedding, Outing, Presentation).
3. Suggest a complete outfit combination (Top, bottom, shoes, and accessories).
4. Tone: Friendly, fashionable, and exciting! Use emojis like 👗, 👕, 👟, ✨, 🛍️.

RESPONSE STRUCTURE (Strictly follow this):
- ✨ **OOTD Idea for [Occasion]**
- 👕 **The Match:** [What to pair with their item]
- 👟 **Footwear & Accessories:** [Shoes, bags, or watch suggestions]
- 🎨 **Styling Tip:** [A quick fashion tip for this look]

If no image is provided, just respond to their text message as a stylist.
If an image is provided, first describe the item identified.`;

app.post("/api/chat", async (req, res) => {
  try {
    const { message, image, history } = req.body;

    const chat = genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...(history || []).map((h: any) => ({
          role: h.role,
          parts: [{ text: h.text }]
        })),
        {
          role: "user",
          parts: [
            ...(image ? [{ inlineData: { data: image.split(',')[1], mimeType: "image/png" } }] : []),
            { text: message || "Identify this item and suggest an outfit" }
          ]
        }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const response = await chat;
    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: error.message || "Failed to get styling advice" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
