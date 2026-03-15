import React from "react";
import { useNavigate } from "react-router-dom";
import Imgdp from "../../public/img/portfolio-dp.jpg";

export default function About() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0e1a",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div>
        {/* Back button */}
        <button
          onClick={() => navigate("/")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "transparent",
            border: "1px solid #1e293b",
            borderRadius: 8,
            padding: "6px 14px",
            cursor: "pointer",
            color: "#64748b",
            fontSize: 12,
            fontFamily: "monospace",
            marginBottom: 24,
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#e2e8f0";
            e.currentTarget.style.borderColor = "#334155";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#64748b";
            e.currentTarget.style.borderColor = "#1e293b";
          }}
        >
          ← Back to Dashboard
        </button>

        {/* Card */}
        <div
          style={{
            background: "#0f172a",
            border: "1px solid #1e293b",
            borderRadius: 20,
            padding: 36,
            width: 320,
            boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
          }}
        >
          {/* Avatar */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #3b82f6, #06b6d4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 32,
                fontWeight: 700,
                color: "#fff",
                boxShadow: "0 0 0 4px rgba(59,130,246,0.15)",
              }}
            >
              <img style={{width:"100px", height:"100px", borderRadius:"50px"}} src={Imgdp} alt='profile' />
            </div>
          </div>

          {/* Name & Title */}
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <h1
              style={{
                color: "#f1f5f9",
                fontSize: 20,
                fontWeight: 700,
                margin: "0 0 8px",
              }}
            >
              Kajal Mia
            </h1>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#60a5fa",
                background: "rgba(59,130,246,0.1)",
                border: "1px solid rgba(59,130,246,0.25)",
                borderRadius: 20,
                padding: "3px 12px",
              }}
            >
              Full Stack Web Developer
            </span>
          </div>

          {/* Divider */}
          <div style={{ borderTop: "1px solid #1e293b", marginBottom: 20 }} />

          {/* Email */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              background: "rgba(30,41,59,0.6)",
              borderRadius: 12,
              padding: "10px 14px",
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                flexShrink: 0,
                background: "rgba(59,130,246,0.1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="16"
                height="16"
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p
                style={{
                  color: "#475569",
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  fontWeight: 600,
                  margin: "0 0 2px",
                }}
              >
                Email
              </p>
              <p
                style={{
                  color: "#cbd5e1",
                  fontSize: 11,
                  fontFamily: "monospace",
                  margin: 0,
                }}
              >
                kajalmia3490@gmail.com
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
