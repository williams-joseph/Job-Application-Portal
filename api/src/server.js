import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import positionsRouter from "./routes/positions.js";
import applicationsRouter from "./routes/applications.js";
import authRouter from "./routes/auth.js";
import settingsRouter from "./routes/settings.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// ─── MIDDLEWARE ──────────────────────────────────────────────────
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      
      const allowedOrigins = [
        'http://localhost', 'http://127.0.0.1',
        process.env.MAIN_WEB_URL, process.env.ADMIN_WEB_URL
      ].filter(Boolean);

      if (allowedOrigins.some(ao => origin.startsWith(ao))) {
        return callback(null, true);
      }
      
      // Allow specific ports 8050-8055 for IP address access
      try {
        const url = new URL(origin);
        if (/^https?:\/\/\d+\.\d+\.\d+\.\d+/.test(origin) && url.port >= 8050 && url.port <= 8060) {
          return callback(null, true);
        }
      } catch {}
      
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// ─── ROUTES ──────────────────────────────────────────────────────
app.use("/api/positions", positionsRouter);
app.use("/api/applications", applicationsRouter);
app.use("/api/auth", authRouter);
app.use("/api/settings", settingsRouter);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "CCJ Job Portal API is running" });
});

// JSON Error Handler fallback (catches Multer errors & preventing HTML res)
app.use((err, req, res, next) => {
  console.error("API Error:", err);
  
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: "File exceeds the 5MB size limit." });
  }
  
  res.status(500).json({ error: err.message || "An unexpected error occurred." });
});

// ─── START ───────────────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 CCJ Job Portal API running on http://0.0.0.0:${PORT}`);
  console.log(`🚀 Accessible at http://localhost:${PORT} or your machine's IP address`);
});
