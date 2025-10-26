import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const PORT = process.env.PORT || 4000;
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

const ai = new GoogleGenAI({});

/* ------------------------- TEXT GENERATION ------------------------- */
app.post("/api/generate-text", async (req, res) => {
  try {
    const { prompt, model = "gemini-2.0-flash" } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt required" });

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    const candidate = response?.candidates?.[0];
    let text = "";

    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.text) text += part.text;
      }
    } else if (response?.text) {
      text = response.text;
    }

    res.json({ text });
  } catch (err) {
    console.error("❌ Text generation error:", err);
    res.status(500).json({
      error: "generation failed",
      details: err.message,
    });
  }
});

/* ------------------------- IMAGE GENERATION ------------------------- */
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, model = "gemini-2.0-flash-preview-image-generation" } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt required" });

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: { responseModalities: ["Text", "Image"] },
    });

    const candidate = response?.candidates?.[0];
    let base64Image = null;

    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData?.data) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (!base64Image) {
      return res.json({
        image: null,
        note: "No image data found — try refining your prompt.",
      });
    }

    const dataUrl = `data:image/png;base64,${base64Image}`;
    res.json({ image: dataUrl });
  } catch (err) {
    console.error("❌ Image generation error:", err);
    res.status(500).json({
      error: "image generation failed",
      details: err.message,
    });
  }
});

/* ------------------------- SERVER START ------------------------- */
app.listen(PORT, () => {
  console.log(`✅ Server listening on http://localhost:${PORT}`);
});
