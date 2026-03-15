import React, { useState, useEffect } from "react";

const RowModal = ({ mode, table, rowData, onClose, onSubmit }) => {
  const [form, setForm] = useState({});

  useEffect(() => {
    if (rowData) setForm(rowData);
    else {
      const empty = {};
      table.fields.forEach((f) => (empty[f] = ""));
      setForm(empty);
    }
  }, [rowData, table]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  const isPKField = (field) => table.primaryKey?.includes(field);

  return (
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
      {/* Backdrop */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.75)",
          backdropFilter: "blur(4px)",
        }}
        onClick={onClose}
      />

      {/* Modal Box */}
      <div
        style={{
          position: "relative",
          background: "#0f1526",
          border: "1px solid #1e2d4a",
          borderRadius: 12,
          width: "100%",
          maxWidth: 700,
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 50px rgba(0,0,0,0.6)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 24px",
            borderBottom: "1px solid #1e2d4a",
          }}
        >
          <div>
            <h2
              style={{
                color: "#f1f5f9",
                fontWeight: 600,
                margin: 0,
                fontSize: 15,
              }}
            >
              {mode === "insert" ? "+ Insert Row" : "✎ Edit Row"}
            </h2>
            <p
              style={{
                color: "#64748b",
                fontSize: 11,
                fontFamily: "monospace",
                margin: "2px 0 0",
              }}
            >
              {table.name}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              color: "#64748b",
              fontSize: 20,
              cursor: "pointer",
              padding: 4,
            }}
          >
            ✕
          </button>
        </div>

        {/* Fields */}
        <form
          onSubmit={handleSubmit}
          style={{ flex: 1, overflowY: "auto", padding: 24 }}
        >
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
          >
            {table.fields.map((field) => (
              <div key={field}>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 11,
                    color: "#94a3b8",
                    marginBottom: 4,
                    fontFamily: "monospace",
                  }}
                >
                  {field}
                  {isPKField(field) && (
                    <span
                      style={{
                        fontSize: 10,
                        color: "#fbbf24",
                        background: "rgba(251,191,36,0.1)",
                        padding: "1px 4px",
                        borderRadius: 3,
                      }}
                    >
                      PK
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={form[field] ?? ""}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, [field]: e.target.value }))
                  }
                  disabled={mode === "edit" && isPKField(field)}
                  placeholder={isPKField(field) ? "(primary key)" : ""}
                  style={{
                    width: "100%",
                    background: "#0a0e1a",
                    fontFamily: "monospace",
                    border: `1px solid ${mode === "edit" && isPKField(field) ? "rgba(180,83,9,0.3)" : "#1e2d4a"}`,
                    borderRadius: 8,
                    padding: "6px 12px",
                    fontSize: 12,
                    color:
                      mode === "edit" && isPKField(field)
                        ? "rgba(251,191,36,0.5)"
                        : "#e2e8f0",
                    outline: "none",
                    boxSizing: "border-box",
                    cursor:
                      mode === "edit" && isPKField(field)
                        ? "not-allowed"
                        : "text",
                    opacity: mode === "edit" && isPKField(field) ? 0.6 : 1,
                  }}
                  onFocus={(e) => {
                    if (!(mode === "edit" && isPKField(field)))
                      e.target.style.borderColor = "#3b82f6";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor =
                      mode === "edit" && isPKField(field)
                        ? "rgba(180,83,9,0.3)"
                        : "#1e2d4a";
                  }}
                />
              </div>
            ))}
          </div>

          {/* Actions */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 24,
              paddingTop: 16,
              borderTop: "1px solid #1e2d4a",
            }}
          >
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: "8px 20px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 13,
                color: "#fff",
                background: mode === "insert" ? "#2563eb" : "#059669",
              }}
            >
              {mode === "insert" ? "Insert Row" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RowModal;
