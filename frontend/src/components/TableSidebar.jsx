import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaDatabase } from "react-icons/fa6";

const TableSidebar = ({
  databases = [],
  selectedDb,
  onDbChange,
  tables = [],
  selectedTable,
  onSelect,
  dbStatus,
}) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [clickedDb, setClickedDb] = useState(null);

  const handleDbClick = (db) => {
    if (db === selectedDb) return;
    setClickedDb(db);
    onDbChange(db);
    setTimeout(() => setClickedDb(null), 600);
  };

  const tableList = Array.isArray(tables) ? tables : [];

  const filtered = tableList.filter(
    (t) =>
      t.label.toLowerCase().includes(search.toLowerCase()) ||
      t.name.toLowerCase().includes(search.toLowerCase()),
  );

  const groups = {
    Billing: [
      "bill1",
      "billB",
      "billGF",
      "billK",
      "billR",
      "billS",
      "billSPA",
      "billHK",
    ],
    Sales: [
      "sales",
      "salesB",
      "salesGF",
      "salesHK",
      "salesK",
      "salesR",
      "salesS",
      "salesSPA",
    ],
    Discount: [
      "tblDiscount",
      "tblDiscountB",
      "tblDiscountGF",
      "tblDiscountK",
      "tblDiscountR",
      "tblDiscountS",
      "tblDiscountSPA",
      "tblDiscountHK",
    ],
    Menu: ["Menu", "Menu_HK", "MenuSPA"],
    Guest: ["Master", "MasterSub", "reseSub", "Rlist", "R1", "S1"],
    Accounts: ["ca_list", "city", "tblMoneyReceipt"],
    System: ["tbluserNICE"],
  };

  const renderList = (list) =>
    list
      .filter((name) => {
        const t = tableList.find((t) => t.name === name);
        return (
          t &&
          (t.label.toLowerCase().includes(search.toLowerCase()) ||
            t.name.toLowerCase().includes(search.toLowerCase()))
        );
      })
      .map((name) => {
        const t = tableList.find((t) => t.name === name);
        if (!t) return null;
        const isSelected = selectedTable?.name === t.name;
        return (
          <button
            key={t.name}
            onClick={() => onSelect(t)}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "6px 10px",
              borderRadius: 6,
              fontSize: 11,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 8,
              border: isSelected
                ? "1px solid rgba(59,130,246,0.4)"
                : "1px solid transparent",
              background: isSelected ? "rgba(37,99,235,0.15)" : "transparent",
              color: isSelected ? "#93c5fd" : "#64748b",
              marginBottom: 1,
            }}
            onMouseEnter={(e) => {
              if (!isSelected) {
                e.currentTarget.style.background = "#1e293b";
                e.currentTarget.style.color = "#cbd5e1";
              }
            }}
            onMouseLeave={(e) => {
              if (!isSelected) {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "#64748b";
              }
            }}
          >
            <span
              style={{
                width: 5,
                height: 5,
                borderRadius: "50%",
                flexShrink: 0,
                background: isSelected ? "#60a5fa" : "#334155",
              }}
            />
            <span
              style={{
                fontFamily: "monospace",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {t.name}
            </span>
          </button>
        );
      });

  const isSearching = search.length > 0;

  return (
    <aside
      style={{
        width: 240,
        flexShrink: 0,
        background: "#0b1120",
        borderRight: "1px solid #1e293b",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      {/* ── Header ── */}
      <div
        onClick={() => window.location.reload()}
        style={{
          padding: "14px 16px",
          borderBottom: "1px solid #1e293b",
          cursor: "pointer",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 6,
          }}
        >
          <div
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background:
                dbStatus === "connected"
                  ? "#4ade80"
                  : dbStatus === "unknown"
                    ? "#facc15"
                    : "#f87171",
              flexShrink: 0,
            }}
          />
          <span
            style={{ fontSize: 10, color: "#64748b", fontFamily: "monospace" }}
          >
            {dbStatus === "connected"
              ? "Connected"
              : dbStatus === "unknown"
                ? "Connecting..."
                : "Disconnected"}
          </span>
        </div>
        <h1
          style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, margin: 0 }}
        >
          KDB Tool
        </h1>
      </div>

      {/* ── Database Selector ── */}
      <div style={{ padding: "10px 12px", borderBottom: "1px solid #1e293b" }}>
        <div
          style={{
            fontSize: 10,
            color: "#334155",
            fontFamily: "monospace",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: 6,
          }}
        >
          Database
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            height: 300,
            overflowY: "auto",
          }}
        >
          {databases.length === 0 ? (
            <div
              style={{
                fontSize: 11,
                color: "#334155",
                fontFamily: "monospace",
              }}
            >
              Loading...
            </div>
          ) : (
            databases.map((db) => {
              const isActive = selectedDb === db;
              return (
                <button
                  key={db}
                  onClick={() => handleDbClick(db)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "6px 10px",
                    borderRadius: 6,
                    border: isActive
                      ? "1px solid rgba(59,130,246,0.6)"
                      : "1px solid #1e293b",
                    background: isActive
                      ? "rgba(37,99,235,0.25)"
                      : clickedDb === db
                        ? "rgba(37,99,235,0.1)"
                        : "#0f172a",
                    color: isActive ? "#93c5fd" : "#64748b",
                    fontSize: 12,
                    fontFamily: "monospace",
                    cursor: db === selectedDb ? "default" : "pointer",
                    fontWeight: isActive ? 600 : 400,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    transform: clickedDb === db ? "scale(0.97)" : "scale(1)",
                    transition: "all 0.15s ease",
                    boxShadow: isActive
                      ? "0 0 0 1px rgba(59,130,246,0.3)"
                      : "none",
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive)
                      e.currentTarget.style.borderColor = "#334155";
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive)
                      e.currentTarget.style.borderColor = "#1e293b";
                  }}
                >
                  <span style={{ fontSize: 14 }}> <FaDatabase /> </span>
                  {db}
                  {isActive && (
                    <span
                      style={{
                        marginLeft: "auto",
                        fontSize: 9,
                        background: "rgba(59,130,246,0.3)",
                        color: "#93c5fd",
                        borderRadius: 3,
                        padding: "1px 5px",
                      }}
                    >
                      ACTIVE
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ── Search ── */}
      <div style={{ padding: "8px 12px", borderBottom: "1px solid #1e293b" }}>
        <input
          type="text"
          placeholder="Search tables..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%",
            background: "#0a0e1a",
            border: "1px solid #1e293b",
            borderRadius: 6,
            padding: "5px 10px",
            fontSize: 11,
            color: "#cbd5e1",
            fontFamily: "monospace",
            outline: "none",
            boxSizing: "border-box",
          }}
          onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
          onBlur={(e) => (e.target.style.borderColor = "#1e293b")}
        />
      </div>

      {/* ── Table List ── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "6px 8px" }}>
        {tableList.length === 0 && (
          <div
            style={{
              textAlign: "center",
              color: "#334155",
              fontSize: 11,
              fontFamily: "monospace",
              padding: "20px 0",
            }}
          >
            Loading tables...
          </div>
        )}

        {isSearching && filtered.length === 0 && (
          <div
            style={{
              textAlign: "center",
              color: "#334155",
              fontSize: 11,
              fontFamily: "monospace",
              padding: "20px 0",
            }}
          >
            No tables found
          </div>
        )}

        {isSearching &&
          filtered.length > 0 &&
          filtered.map((t) => {
            const isSelected = selectedTable?.name === t.name;
            return (
              <button
                key={t.name}
                onClick={() => onSelect(t)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "6px 10px",
                  borderRadius: 6,
                  fontSize: 11,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  border: isSelected
                    ? "1px solid rgba(59,130,246,0.4)"
                    : "1px solid transparent",
                  background: isSelected
                    ? "rgba(37,99,235,0.15)"
                    : "transparent",
                  color: isSelected ? "#93c5fd" : "#64748b",
                  marginBottom: 1,
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = "#1e293b";
                    e.currentTarget.style.color = "#cbd5e1";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "#64748b";
                  }
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: isSelected ? "#60a5fa" : "#334155",
                  }}
                />
                <span
                  style={{
                    fontFamily: "monospace",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {t.name}
                </span>
              </button>
            );
          })}

        {!isSearching &&
          tableList.length > 0 &&
          Object.entries(groups).map(([groupName, tableNames]) => {
            const items = renderList(tableNames).filter(Boolean);
            if (items.length === 0) return null;
            return (
              <div key={groupName} style={{ marginBottom: 10 }}>
                <div
                  style={{
                    padding: "3px 6px",
                    fontSize: 9,
                    fontWeight: 700,
                    color: "#1e3a5f",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                  }}
                >
                  {groupName}
                </div>
                <div>{items}</div>
              </div>
            );
          })}
      </div>

      {/* ── About Link ── */}
      <div style={{ padding: "10px 12px", borderTop: "1px solid #1e293b" }}>
        <button
          onClick={() => navigate("/about")}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "transparent",
            border: "1px solid #1e293b",
            borderRadius: 8,
            padding: "7px 12px",
            cursor: "pointer",
            color: "#475569",
            fontSize: 11,
            fontFamily: "monospace",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#0f172a";
            e.currentTarget.style.color = "#94a3b8";
            e.currentTarget.style.borderColor = "#334155";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "#475569";
            e.currentTarget.style.borderColor = "#1e293b";
          }}
        >
          <div style={{ textAlign: "left" }}>
            <div style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600 }}>
              About
            </div>
            <div style={{ color: "#334155", fontSize: 10 }}>Developer</div>
          </div>
          <span style={{ marginLeft: "auto", fontSize: 14, color: "#334155" }}>
            →
          </span>
        </button>
      </div>
    </aside>
  );
};

export default TableSidebar;
