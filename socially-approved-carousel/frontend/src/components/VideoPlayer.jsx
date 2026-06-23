import React, { useRef, useEffect, useState, useCallback } from "react";

function fmtNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}

function fmtTime(s) {
  if (!s || isNaN(s)) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

/* ─── Icon primitives ─────────────────────────────────────────── */
function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="white">
      <path d="M6 4l14 7-14 7V4z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="white">
      <rect x="5" y="4" width="4" height="14" rx="1" />
      <rect x="13" y="4" width="4" height="14" rx="1" />
    </svg>
  );
}
function MuteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="white">
      <path d="M3 6.5h3l4-3.5v12L6 11.5H3V6.5z" />
      <line x1="13" y1="6" x2="17" y2="12" stroke="white" strokeWidth="1.5" />
      <line x1="17" y1="6" x2="13" y2="12" stroke="white" strokeWidth="1.5" />
    </svg>
  );
}
function UnmuteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="white">
      <path d="M3 6.5h3l4-3.5v12L6 11.5H3V6.5z" />
      <path d="M13 6a5 5 0 010 6M15 4a8 8 0 010 10" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
function HeartIcon({ filled }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill={filled ? "#EC4899" : "none"} stroke={filled ? "#EC4899" : "white"} strokeWidth="1.8">
      <path d="M11 19S3 13.5 3 7.5A4 4 0 0111 5a4 4 0 018 2.5c0 6-8 11.5-8 11.5z" />
    </svg>
  );
}
function ShareIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="15" cy="4" r="2" />
      <circle cx="5" cy="10" r="2" />
      <circle cx="15" cy="16" r="2" />
      <path d="M7 9l6-4M7 11l6 4" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <div
      style={{
        width: 36,
        height: 36,
        border: "3px solid rgba(139,92,246,0.2)",
        borderTop: "3px solid #8B5CF6",
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
      }}
    />
  );
}

/* ─── VideoPlayer ─────────────────────────────────────────────── */
export function VideoPlayer({ video, isActive, onLike, onShare }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const controlTimer = useRef(null);

  // ── Auto-play/pause based on IntersectionObserver ──────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const vid = videoRef.current;
        if (!vid) return;
        if (entry.isIntersecting && isActive) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.6 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isActive]);

  // ── When active state changes ──────────────────────────────────
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isActive) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
      vid.currentTime = 0;
      setProgress(0);
      setCurrentTime(0);
      setPlaying(false);
    }
  }, [isActive]);

  const togglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
    resetControlTimer();
  }, []);

  const toggleMute = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuted(vid.muted);
    resetControlTimer();
  }, []);

  const resetControlTimer = () => {
    setShowControls(true);
    clearTimeout(controlTimer.current);
    controlTimer.current = setTimeout(() => setShowControls(false), 2500);
  };

  const handleVideoTap = () => {
    resetControlTimer();
  };

  const handleProgressClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const vid = videoRef.current;
    if (vid && vid.duration) {
      vid.currentTime = ratio * vid.duration;
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleVideoTap}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "#000",
        borderRadius: 16,
        overflow: "hidden",
        userSelect: "none",
      }}
    >
      {/* ── Video element (only rendered if active or ±1 neighbor) ── */}
      <video
        ref={videoRef}
        src={video.videoUrl}
        muted={muted}
        loop
        playsInline
        preload={isActive ? "auto" : "none"}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        onPlay={() => { setPlaying(true); setLoading(false); }}
        onPause={() => setPlaying(false)}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onPlaying={() => setLoading(false)}
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
        onTimeUpdate={(e) => {
          const vid = e.target;
          if (vid.duration) {
            setProgress((vid.currentTime / vid.duration) * 100);
            setCurrentTime(vid.currentTime);
          }
        }}
      />

      {/* ── Loading spinner ─────────────────────────────────────── */}
      {loading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.4)",
          }}
        >
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <SpinnerIcon />
        </div>
      )}

      {/* ── Gradient overlay ────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(8,8,16,0.85) 0%, rgba(8,8,16,0.0) 45%, rgba(8,8,16,0.3) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* ── Tap-to-play overlay ─────────────────────────────────── */}
      <div
        onClick={togglePlay}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        {!playing && !loading && (
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(6px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid rgba(255,255,255,0.2)",
            }}
          >
            <PlayIcon />
          </div>
        )}
      </div>

      {/* ── Side action buttons ─────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          right: 12,
          bottom: 100,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          alignItems: "center",
          zIndex: 10,
        }}
      >
        {/* Like */}
        <ActionBtn
          onClick={(e) => { e.stopPropagation(); onLike(); }}
          icon={<HeartIcon filled={video._liked} />}
          label={fmtNum(video.likes)}
          color={video._liked ? "#EC4899" : "rgba(255,255,255,0.7)"}
          glow={video._liked ? "0 0 14px rgba(236,72,153,0.5)" : "none"}
        />
        {/* Share */}
        <ActionBtn
          onClick={(e) => { e.stopPropagation(); onShare(); }}
          icon={<ShareIcon />}
          label={fmtNum(video.shares)}
          color="rgba(255,255,255,0.7)"
        />
      </div>

      {/* ── Bottom controls bar ─────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "0 14px 16px",
          zIndex: 10,
          transition: "opacity 0.3s ease",
          opacity: showControls ? 1 : 0,
        }}
      >
        {/* Video meta */}
        <p style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14, color: "#fff", marginBottom: 2 }}>
          {video.title}
        </p>
        <p style={{ fontSize: 12, color: "rgba(240,238,248,0.6)", marginBottom: 10 }}>
          {video.author}
        </p>

        {/* Controls row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <button
            onClick={(e) => { e.stopPropagation(); togglePlay(); }}
            style={iconBtnStyle}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); toggleMute(); }}
            style={iconBtnStyle}
          >
            {muted ? <MuteIcon /> : <UnmuteIcon />}
          </button>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", minWidth: 70 }}>
            {fmtTime(currentTime)} / {fmtTime(duration)}
          </span>
        </div>

        {/* Progress bar */}
        <div
          onClick={(e) => { e.stopPropagation(); handleProgressClick(e); }}
          style={{
            height: 3,
            background: "rgba(255,255,255,0.15)",
            borderRadius: 999,
            cursor: "pointer",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "linear-gradient(90deg, #8B5CF6, #EC4899)",
              borderRadius: 999,
              transition: "width 0.1s linear",
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* ─── Action button ───────────────────────────────────────────── */
function ActionBtn({ onClick, icon, label, color, glow = "none" }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        filter: glow !== "none" ? `drop-shadow(${glow})` : "none",
        transition: "transform 0.15s ease, filter 0.2s ease",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.15)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
    >
      {icon}
      <span style={{ fontSize: 11, fontWeight: 600, color }}>{label}</span>
    </button>
  );
}

const iconBtnStyle = {
  background: "rgba(255,255,255,0.08)",
  border: "none",
  borderRadius: "50%",
  width: 32,
  height: 32,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  backdropFilter: "blur(4px)",
};
