import React, { useEffect, useRef, useCallback } from "react";
import { VideoPlayer } from "./VideoPlayer.jsx";

/* ─── Close button ────────────────────────────────────────────── */
function CloseBtn({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        position: "absolute",
        top: 16,
        left: 16,
        zIndex: 200,
        background: "rgba(15,15,28,0.7)",
        border: "1px solid rgba(139,92,246,0.3)",
        borderRadius: "50%",
        width: 38,
        height: 38,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        backdropFilter: "blur(8px)",
        color: "#fff",
        fontSize: 18,
      }}
      aria-label="Close"
    >
      ×
    </button>
  );
}

/* ─── Nav arrow ───────────────────────────────────────────────── */
function NavArrow({ dir, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        position: "absolute",
        top: "50%",
        [dir === "prev" ? "left" : "right"]: 12,
        transform: "translateY(-50%)",
        zIndex: 200,
        background: "rgba(15,15,28,0.6)",
        border: "1px solid rgba(139,92,246,0.25)",
        borderRadius: "50%",
        width: 36,
        height: 36,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "not-allowed" : "pointer",
        backdropFilter: "blur(8px)",
        color: disabled ? "rgba(255,255,255,0.2)" : "#fff",
        fontSize: 18,
        transition: "opacity 0.2s",
        opacity: disabled ? 0.4 : 1,
      }}
      aria-label={dir === "prev" ? "Previous video" : "Next video"}
    >
      {dir === "prev" ? "‹" : "›"}
    </button>
  );
}

/* ─── VideoModal ──────────────────────────────────────────────── */
export function VideoModal({ videos, activeIndex, onClose, onIndexChange, onLike, onShare }) {
  const backdropRef = useRef(null);
  const touchStartX = useRef(null);

  // ── Keyboard nav ──────────────────────────────────────────────
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") goNext();
      if (e.key === "ArrowLeft"  || e.key === "ArrowUp")   goPrev();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex]);

  // ── Prevent body scroll while modal is open ───────────────────
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const goNext = useCallback(() => {
    if (activeIndex < videos.length - 1) onIndexChange(activeIndex + 1);
  }, [activeIndex, videos.length]);

  const goPrev = useCallback(() => {
    if (activeIndex > 0) onIndexChange(activeIndex - 1);
  }, [activeIndex]);

  // ── Touch/swipe ───────────────────────────────────────────────
  const handleTouchStart = (e) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd   = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) { dx < 0 ? goNext() : goPrev(); }
    touchStartX.current = null;
  };

  // ── Click backdrop to close ───────────────────────────────────
  const handleBackdropClick = (e) => {
    if (e.target === backdropRef.current) onClose();
  };

  if (!videos.length) return null;

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(8,8,16,0.88)",
        backdropFilter: "blur(16px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        animation: "fadeIn 0.2s ease",
      }}
    >
      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
      `}</style>

      {/* ── Inner carousel ──────────────────────────────────────── */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          position: "relative",
          width: "min(420px, 95vw)",
          height: "min(740px, 90vh)",
          display: "flex",
          gap: 12,
          alignItems: "center",
        }}
      >
        <CloseBtn onClick={onClose} />
        <NavArrow dir="prev" onClick={goPrev} disabled={activeIndex === 0} />
        <NavArrow dir="next" onClick={goNext} disabled={activeIndex === videos.length - 1} />

        {/* ── Slide track ─────────────────────────────────────── */}
        {videos.map((video, i) => {
          // PERFORMANCE: only render the active video and its immediate neighbors
          // All other slides stay as empty placeholders — no <video> elements in the DOM
          const distance = Math.abs(i - activeIndex);
          if (distance > 1) return null;

          return (
            <div
              key={video.id}
              style={{
                position: "absolute",
                inset: 0,
                opacity: i === activeIndex ? 1 : 0,
                transform: `translateX(${(i - activeIndex) * 104}%)`,
                transition: "transform 0.35s cubic-bezier(0.4,0,0.2,1), opacity 0.25s ease",
                pointerEvents: i === activeIndex ? "auto" : "none",
                willChange: "transform",
              }}
            >
              <VideoPlayer
                video={video}
                isActive={i === activeIndex}
                onLike={() => onLike(video.id)}
                onShare={() => onShare(video.id)}
              />
            </div>
          );
        })}

        {/* ── Dot indicators ─────────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            bottom: -28,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 5,
          }}
        >
          {videos.map((_, i) => (
            <button
              key={i}
              onClick={() => onIndexChange(i)}
              style={{
                width: i === activeIndex ? 20 : 6,
                height: 6,
                borderRadius: 999,
                background: i === activeIndex
                  ? "linear-gradient(90deg,#8B5CF6,#EC4899)"
                  : "rgba(255,255,255,0.2)",
                border: "none",
                cursor: "pointer",
                padding: 0,
                transition: "width 0.25s ease, background 0.25s ease",
              }}
              aria-label={`Go to video ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* ── Video counter ────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          top: 18,
          right: 18,
          fontSize: 12,
          color: "rgba(240,238,248,0.4)",
          fontFamily: "var(--font-display)",
          fontWeight: 600,
          letterSpacing: "0.05em",
        }}
      >
        {activeIndex + 1} / {videos.length}
      </div>
    </div>
  );
}
