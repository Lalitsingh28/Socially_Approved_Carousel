import React, { useState, useEffect, useCallback } from "react";
import { OuterFeed } from "./components/OuterFeed.jsx";
import { VideoModal } from "./components/VideoModal.jsx";
import { Toast } from "./components/Toast.jsx";
import { useToast } from "./hooks/useToast.js";

const API = "/api";

/* ─── Header ──────────────────────────────────────────────────── */
function Header() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(8,8,16,0.85)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(139,92,246,0.12)",
        padding: "14px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {/* Logo mark */}
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: "linear-gradient(135deg, #8B5CF6, #EC4899)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
            <path d="M3 3l5 4-5 4V3zM9 5h5M9 8h4M9 11h3" strokeWidth="1.5" stroke="white" strokeLinecap="round" />
          </svg>
        </div>
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 18,
            fontWeight: 700,
            background: "linear-gradient(135deg, #8B5CF6, #EC4899)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "-0.02em",
          }}
        >
          Socially
        </span>
      </div>

      <nav style={{ display: "flex", gap: 6 }}>
        {["Discover", "Following", "Live"].map((tab, i) => (
          <button
            key={tab}
            style={{
              background: i === 0 ? "rgba(139,92,246,0.12)" : "transparent",
              border: i === 0 ? "1px solid rgba(139,92,246,0.3)" : "1px solid transparent",
              color: i === 0 ? "#8B5CF6" : "var(--muted)",
              borderRadius: 999,
              padding: "5px 14px",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "var(--font-body)",
              transition: "all 0.15s ease",
            }}
          >
            {tab}
          </button>
        ))}
      </nav>
    </header>
  );
}

/* ─── App ─────────────────────────────────────────────────────── */
export default function App() {
  const [videos, setVideos] = useState([]);
  const [activeIndex, setActiveIndex] = useState(null);
  const [error, setError] = useState(null);
  const { toasts, addToast } = useToast();

  // ── Fetch videos ──────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API}/videos`)
      .then((r) => r.json())
      .then((data) => setVideos(data.map((v) => ({ ...v, _liked: false }))))
      .catch(() => setError("Could not load videos. Make sure the backend is running on port 3001."));
  }, []);

  // ── Like (optimistic) ─────────────────────────────────────────
  const handleLike = useCallback(async (id) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const nowLiked = !v._liked;
        return { ...v, _liked: nowLiked, likes: v.likes + (nowLiked ? 1 : -1) };
      })
    );

    const video = videos.find((v) => v.id === id);
    const endpoint = video?._liked ? "/api/unlike" : "/api/like";

    try {
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {
      // Revert on failure
      setVideos((prev) =>
        prev.map((v) => {
          if (v.id !== id) return v;
          return { ...v, _liked: !v._liked, likes: v.likes + (v._liked ? -1 : 1) };
        })
      );
      addToast("❌ Like failed, reverting…", "error");
    }
  }, [videos, addToast]);

  // ── Share ─────────────────────────────────────────────────────
  const handleShare = useCallback(async (id) => {
    const video = videos.find((v) => v.id === id);
    const shareUrl = `${window.location.origin}/?v=${id}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      addToast("🔗 Link copied to clipboard!");
    } catch {
      addToast("📋 Copy this link: " + shareUrl);
    }

    try {
      await fetch(`${API}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, platform: "clipboard" }),
      });
      setVideos((prev) =>
        prev.map((v) => (v.id === id ? { ...v, shares: v.shares + 1 } : v))
      );
    } catch {
      // silently ignore telemetry failure
    }
  }, [videos, addToast]);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      <Header />

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 0 60px" }}>
        {/* ── Page heading ──────────────────────────────────────── */}
        <div style={{ padding: "0 24px 28px" }}>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(24px, 4vw, 36px)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "var(--text)",
              marginBottom: 6,
            }}
          >
            What's happening
          </h1>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>
            {videos.length} videos · tap any to watch
          </p>
        </div>

        {/* ── Error state ───────────────────────────────────────── */}
        {error && (
          <div
            style={{
              margin: "0 24px",
              padding: 20,
              background: "rgba(236,72,153,0.08)",
              border: "1px solid rgba(236,72,153,0.25)",
              borderRadius: 12,
              color: "#EC4899",
              fontSize: 14,
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* ── Outer Feed ────────────────────────────────────────── */}
        <OuterFeed videos={videos} onOpen={(i) => setActiveIndex(i)} />
      </main>

      {/* ── Modal ─────────────────────────────────────────────────── */}
      {activeIndex !== null && (
        <VideoModal
          videos={videos}
          activeIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
          onIndexChange={setActiveIndex}
          onLike={handleLike}
          onShare={handleShare}
        />
      )}

      {/* ── Toasts ────────────────────────────────────────────────── */}
      <Toast toasts={toasts} />
    </div>
  );
}
