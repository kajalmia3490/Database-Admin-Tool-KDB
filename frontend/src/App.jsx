import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import TableSidebar from "./components/TableSidebar";
import DataTable from "./components/DataTable";
import { getDatabases, getTables } from "./utils/api";
import About from "./components/About";
import { FaDatabase } from "react-icons/fa6";

function App() {
  const [databases, setDatabases] = useState([]);
  const [selectedDb, setSelectedDb] = useState(null);
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [dbStatus, setDbStatus] = useState("unknown");

  // Load databases + tables on mount
  useEffect(() => {
    // Load databases + tables in parallel
    Promise.all([getDatabases(), getTables()])
      .then(([dbData, tableData]) => {
        const dbList = Array.isArray(dbData) ? dbData : [];
        setDatabases(dbList);
        if (dbList.length > 0) setSelectedDb(dbList[0]);
        setTables(Array.isArray(tableData) ? tableData : []);
        setDbStatus("connected");
      })
      .catch((err) => {
        console.error("[App] load error:", err.message);
        setDbStatus("error");
      });
  }, []);

  const [switching, setSwitching] = useState(false);

  // When DB changes — animate transition
  const handleDbChange = (db) => {
    if (db === selectedDb) return;
    setSwitching(true);
    setTimeout(() => {
      setSelectedDb(db);
      setSelectedTable(null);
      setSwitching(false);
    }, 400);
  };

  return (
    <Routes>
      <Route path="/about" element={<About />} />
      <Route
        path="/"
        element={
          <div
            style={{
              display: "flex",
              height: "100vh",
              background: "#0a0e1a",
              overflow: "hidden",
            }}
          >
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "#141c32",
                  border: "1px solid #1e2d4a",
                  color: "#e2e8f0",
                  fontSize: "12px",
                },
              }}
            />

            <TableSidebar
              databases={databases}
              selectedDb={selectedDb}
              onDbChange={handleDbChange}
              tables={tables}
              selectedTable={selectedTable}
              onSelect={setSelectedTable}
              dbStatus={dbStatus}
            />

            <main
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                position: "relative",
              }}
            >
              {/* ── DB Switch overlay ── */}
              {switching && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 100,
                    background: "#0a0e1a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: 16,
                    animation: "fadeInOut 0.4s ease",
                  }}
                >
                  <div style={{ fontSize: 48 }}>🗄️</div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 600,
                      color: "#60a5fa",
                      fontFamily: "monospace",
                    }}
                  >
                    Switching to {selectedDb}...
                  </div>
                  <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: "#3b82f6",
                          animation: `bounce 0.8s ease ${i * 0.15}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {selectedTable && selectedDb ? (
                <div
                  className="content-enter"
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                  }}
                >
                  {/* Header */}
                  <div className="table-header">
                    <div>
                      {/* DB badge */}
                      <div style={{ marginBottom: 2 }}>
                        <span
                          style={{
                            fontSize: 10,
                            fontFamily: "monospace",
                            fontWeight: 700,
                            background: "rgba(59,130,246,0.15)",
                            color: "#60a5fa",
                            border: "1px solid rgba(59,130,246,0.3)",
                            borderRadius: 4,
                            padding: "1px 7px",
                            marginRight: 6,
                          }}
                        >
                          {selectedDb}
                        </span>
                      </div>
                      <h2
                        style={{
                          color: "#f1f5f9",
                          fontWeight: 600,
                          fontSize: 15,
                          margin: 0,
                        }}
                      >
                        {selectedTable.label}
                      </h2>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          marginTop: 2,
                        }}
                      >
                        <span
                          style={{
                            color: "#475569",
                            fontSize: 11,
                            fontFamily: "monospace",
                          }}
                        >
                          {selectedTable.name}
                        </span>
                        <span style={{ color: "#334155" }}>·</span>
                        <span style={{ color: "#475569", fontSize: 11 }}>
                          {selectedTable.fields.length} fields
                        </span>
                        <span style={{ color: "#334155" }}>·</span>
                        <span
                          style={{
                            color: "#b45309",
                            fontSize: 11,
                            fontFamily: "monospace",
                          }}
                        >
                          PK: {selectedTable.primaryKey.join(", ")}
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: 4,
                        flexWrap: "wrap",
                        marginLeft: "auto",
                      }}
                    >
                      {selectedTable.fields.slice(0, 5).map((f) => (
                        <span key={f} className="field-badge">
                          {f}
                        </span>
                      ))}
                      {selectedTable.fields.length > 5 && (
                        <span
                          className="field-badge"
                          style={{ color: "#334155" }}
                        >
                          +{selectedTable.fields.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ flex: 1, overflow: "hidden" }}>
                    <DataTable
                      key={`${selectedDb}-${selectedTable.name}`}
                      db={selectedDb}
                      table={selectedTable}
                    />
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 64, marginBottom: 8, color:"yellow" }}> <FaDatabase /> </div>
                    <h2
                      style={{
                        color: "#cbd5e1",
                        fontSize: 20,
                        fontWeight: 600,
                        margin: "0 0 8px",
                      }}
                    >
                      KDB Tool
                    </h2>
                    <p
                      style={{
                        color: "#334155",
                        fontSize: 20,
                        fontFamily: "monospace",
                        margin: 0,
                      }}
                    >
                      {selectedDb
                        ? `Connected to ${selectedDb}`
                        : "Select a database and table to begin"}
                    </p>
                    <div
                      style={{
                        display: "flex",
                        gap: 12,
                        justifyContent: "center",
                        marginTop: 24,
                      }}
                    >
                      {[
                        ["➕", "Insert"],
                        ["✎", "Edit"],
                        ["🗘", "Update"],
                        ["🗑", "Delete"],
                      ].map(([icon, label]) => (
                        <div
                          key={label}
                          className="card"
                          style={{ padding: "12px 20px", textAlign: "center" }}
                        >
                          <div style={{ fontSize: 20, marginBottom: 4 }}>
                            {icon}
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              color: "#475569",
                              fontFamily: "monospace",
                            }}
                          >
                            {label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        }
      />
    </Routes>
  );
}

export default App;
