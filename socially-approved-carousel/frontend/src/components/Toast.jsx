import React from "react";

const styles = {
  container: {
    position: "fixed",
    bottom: "24px",
    left: "50%",
    transform: "translateX(-50%)",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    zIndex: 9999,
    pointerEvents: "none",
  },
  toast: {
    background: "rgba(15,15,28,0.95)",
    border: "1px solid rgba(139,92,246,0.4)",
    color: "#F0EEF8",
    padding: "10px 20px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: 500,
    backdropFilter: "blur(12px)",
    animation: "toastIn 0.25s ease",
    whiteSpace: "nowrap",
  },
};

export function Toast({ toasts }) {
  if (!toasts.length) return null;
  return (
    <>
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(8px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
      <div style={styles.container}>
        {toasts.map((t) => (
          <div key={t.id} style={styles.toast}>
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
}
