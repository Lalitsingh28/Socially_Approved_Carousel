const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Load videos into memory on startup
const DATA_PATH = path.join(__dirname, "videos.json");
let videos = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));

// ─── GET /api/videos ──────────────────────────────────────────────────────────
app.get("/api/videos", (req, res) => {
  res.json(videos);
});

// ─── POST /api/like ───────────────────────────────────────────────────────────
// Body: { id: string }
app.post("/api/like", (req, res) => {
  const { id } = req.body;
  const video = videos.find((v) => v.id === id);

  if (!video) {
    return res.status(404).json({ error: "Video not found" });
  }

  video.likes += 1;

  // Persist back to disk (optional; keeps data across restarts)
  fs.writeFileSync(DATA_PATH, JSON.stringify(videos, null, 2));

  res.json({ id: video.id, likes: video.likes });
});

// ─── POST /api/unlike ─────────────────────────────────────────────────────────
// Body: { id: string }
app.post("/api/unlike", (req, res) => {
  const { id } = req.body;
  const video = videos.find((v) => v.id === id);

  if (!video) {
    return res.status(404).json({ error: "Video not found" });
  }

  video.likes = Math.max(0, video.likes - 1);
  fs.writeFileSync(DATA_PATH, JSON.stringify(videos, null, 2));

  res.json({ id: video.id, likes: video.likes });
});

// ─── POST /api/share ──────────────────────────────────────────────────────────
// Body: { id: string, platform: string }
app.post("/api/share", (req, res) => {
  const { id, platform = "clipboard" } = req.body;
  const video = videos.find((v) => v.id === id);

  if (!video) {
    return res.status(404).json({ error: "Video not found" });
  }

  video.shares += 1;
  fs.writeFileSync(DATA_PATH, JSON.stringify(videos, null, 2));

  console.log(`[SHARE] Video "${video.title}" shared via ${platform}`);
  res.json({ id: video.id, shares: video.shares, platform });
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
