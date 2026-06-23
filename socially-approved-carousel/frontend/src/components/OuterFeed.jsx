import React, { useRef } from "react";
import { useIntersection } from "../hooks/useIntersection.js";

/* ─── Format helpers ─────────────────────────────────────────── */
function fmtNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}

/* ─── Single thumbnail card ──────────────────────────────────── */
function ThumbnailCard({ video, index, onClick }) {
  const [ref, visible] = useIntersection({ threshold: 0.1 });

  return (
    <div
      ref={ref}
      onClick={() => onClick(index)}
      style={{
        flex: "0 0 160px",
        width: 160,
        height: 260,
        borderRadius: 14,
        overflow: "hidden",
        position: "relative",
        cursor: "pointer",
        border: "1px solid rgba(139,92,246,0.15)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        background: "#0f0f1c",
        scrollSnapAlign: "start",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.04)";
        e.currentTarget.style.boxShadow = "0 0 24px rgba(139,92,246,0.35)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Lazy-load the image only when near viewport */}
      {visible && (
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          loading="lazy"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      )}

      {/* Gradient overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(8,8,16,0.92) 0%, rgba(8,8,16,0.2) 55%, transparent 100%)",
        }}
      />

      {/* Play icon */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%,-60%)",
          width: 36,
          height: 36,
          borderRadius: "50%",
          background: "rgba(139,92,246,0.75)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backdropFilter: "blur(4px)",
        }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="white">
          <path d="M3 2l9 5-9 5V2z" />
        </svg>
      </div>

      {/* Meta */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "12px 12px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 12,
            fontWeight: 700,
            color: "#fff",
            lineHeight: 1.3,
            margin: 0,
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {video.title}
        </p>
        <span style={{ fontSize: 11, color: "rgba(240,238,248,0.75)", marginBottom: 2 }}>
          {video.author}
        </span>
        <p
          style={{
            fontSize: 10,
            color: "rgba(255,255,255,0.75)",
            margin: 0,
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {video.description}
        </p>
        <div style={{ display: "flex", gap: 12, fontSize: 10, color: "rgba(255,255,255,0.8)" }}>
          <span>❤️ {fmtNum(video.likes)}</span>
          <span>🔁 {fmtNum(video.shares)}</span>
          <span>👁️ {fmtNum(video.views)}</span>
        </div>
      </div>
    </div>
  );
}

/* ─── Section row ────────────────────────────────────────────── */
function FeedSection({ label, videos, startIndex, onOpen }) {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  return (
    <section style={{ marginBottom: 40 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 18,
            fontWeight: 700,
            color: "var(--text)",
            letterSpacing: "-0.01em",
          }}
        >
          {label}
        </h2>
        <div style={{ display: "flex", gap: 6 }}>
          {["‹", "›"].map((ch, i) => (
            <button
              key={i}
              onClick={() => scroll(i === 0 ? -1 : 1)}
              style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
                color: "var(--text)",
                width: 30,
                height: 30,
                borderRadius: "50%",
                fontSize: 16,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                lineHeight: 1,
              }}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          paddingBottom: 8,
          scrollbarWidth: "none",
        }}
      >
        {videos.map((v, i) => (
          <ThumbnailCard
            key={v.id}
            video={v}
            index={startIndex + i}
            onClick={onOpen}
          />
        ))}
      </div>
    </section>
  );
}

/* ─── Outer Feed ─────────────────────────────────────────────── */
export function OuterFeed({ videos, onOpen }) {
  if (!videos.length) {
    return (
      <div style={{ padding: 60, textAlign: "center", color: "var(--muted)" }}>
        Loading videos…
      </div>
    );
  }

  // Split into themed sections
  const trending = videos.slice(0, 8);
  const forYou   = videos.slice(8, 16);
  const discover = videos.slice(16);

  return (
    <div style={{ padding: "0 24px" }}>
      <FeedSection label="🔥 Trending Now"    videos={trending} startIndex={0} onOpen={onOpen} />
      {forYou.length > 0 && (
        <FeedSection label="✨ For You" videos={forYou} startIndex={8} onOpen={onOpen} />
      )}
      {discover.length > 0 && (
        <FeedSection label="🌐 Discover" videos={discover} startIndex={16} onOpen={onOpen} />
      )}
    </div>
  );
}

function HeartIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="currentColor">
      <path d="M7 12.5S1 8.5 1 4.5A3 3 0 017 2.3 3 3 0 0113 4.5c0 4-6 8-6 8z" />
    </svg>
  );
}
