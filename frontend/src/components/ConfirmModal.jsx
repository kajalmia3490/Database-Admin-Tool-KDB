import React from "react";

const ConfirmModal = ({ message, onConfirm, onCancel }) => (
  <div
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 50,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(4px)",
      }}
      onClick={onCancel}
    />
    <div
      style={{
        position: "relative",
        background: "#0f1526",
        border: "1px solid rgba(239,68,68,0.3)",
        borderRadius: 12,
        padding: 24,
        maxWidth: 380,
        width: "100%",
        boxShadow: "0 25px 50px rgba(0,0,0,0.6)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "rgba(239,68,68,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            color: "#f87171",
            flexShrink: 0,
          }}
        >
          ⚠
        </div>
        <div>
          <h3
            style={{
              color: "#f1f5f9",
              fontWeight: 600,
              margin: 0,
              fontSize: 15,
            }}
          >
            Confirm Delete
          </h3>
          <p style={{ color: "#94a3b8", fontSize: 11, margin: "2px 0 0" }}>
            This action cannot be undone
          </p>
        </div>
      </div>

      <p
        style={{
          color: "#cbd5e1",
          fontSize: 12,
          marginBottom: 20,
          fontFamily: "monospace",
          background: "#0a0e1a",
          borderRadius: 8,
          padding: 12,
          border: "1px solid #1e2d4a",
          wordBreak: "break-all",
        }}
      >
        {message}
      </p>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button onClick={onCancel} className="btn-ghost">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          style={{
            padding: "8px 16px",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 13,
            background: "#dc2626",
            color: "#fff",
          }}
          onMouseEnter={(e) => (e.target.style.background = "#ef4444")}
          onMouseLeave={(e) => (e.target.style.background = "#dc2626")}
        >
          Delete Row
        </button>
      </div>
    </div>
  </div>
);

export default ConfirmModal;
