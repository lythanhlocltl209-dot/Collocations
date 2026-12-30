import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleAiRequest } from "./api/ai.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post("/api/ai", async (req, res) => {
    try {
      const payload = (req.body ?? {}) as Record<string, unknown>;
      const result = await handleAiRequest(payload);
      res.status(200).json(result);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi gọi dịch vụ AI.";
      const isKeyMissing = message.includes("GEMINI_API_KEY");
      const isRateLimit = message.includes("429") || message.includes("RESOURCE_EXHAUSTED");
      const status = isKeyMissing ? 503 : isRateLimit ? 429 : 500;
      res.status(status).json({
        ok: false,
        error: isRateLimit
          ? "Hệ thống AI đang bận (vượt hạn mức tạm thời). Vui lòng đợi vài giây rồi thử lại."
          : message,
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Collocation Master server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
