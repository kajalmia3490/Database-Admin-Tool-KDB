import React, { useState, useEffect, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import {
  getRows,
  insertRow,
  updateRow,
  deleteRow,
  updateCell,
} from "../utils/api";
import RowModal from "./RowModal";
import ConfirmModal from "./ConfirmModal";

const DataTable = ({ db, table }) => {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [searchField, setSearchField] = useState(table.fields[0]);
  const [pageSize, setPageSize] = useState(50);

  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [editingCell, setEditingCell] = useState(null);
  const [cellValue, setCellValue] = useState("");
  const cellInputRef = useRef(null);

  const fetchRows = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getRows(db, table.name, {
        page,
        pageSize,
        search,
        searchField,
      });
      setRows(data.rows);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (err) {
      toast.error("Failed to load rows: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [table.name, page, pageSize, search, searchField]);

  useEffect(() => {
    setPage(1);
    setEditingCell(null);
  }, [table.name]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  useEffect(() => {
    if (editingCell && cellInputRef.current) cellInputRef.current.focus();
  }, [editingCell]);

  const getPKValues = (row) => {
    const pks = {};
    table.primaryKey.forEach((k) => (pks[k] = row[k]));
    return pks;
  };

  const handleInsert = async (form) => {
    try {
      await insertRow(db, table.name, form);
      toast.success("Row inserted!");
      setModal(null);
      fetchRows();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  const handleEdit = async (form) => {
    const pkValues = getPKValues(form);
    const updates = { ...form };
    table.primaryKey.forEach((k) => delete updates[k]);
    try {
      await updateRow(db, table.name, pkValues, updates);
      toast.success("Row updated!");
      setModal(null);
      fetchRows();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteRow(db, table.name, getPKValues(deleteTarget));
      toast.success("Row deleted!");
      setDeleteTarget(null);
      fetchRows();
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
  };

  const startCellEdit = (rowIdx, field, currentValue) => {
    if (table.primaryKey.includes(field)) return;
    setEditingCell({ rowIdx, field });
    setCellValue(currentValue ?? "");
  };

  const commitCellEdit = async () => {
    if (!editingCell) return;
    const row = rows[editingCell.rowIdx];
    const pkValues = getPKValues(row);
    try {
      await updateCell(db, table.name, pkValues, editingCell.field, cellValue);
      toast.success(`${editingCell.field} updated`);
      setRows((prev) => {
        const next = [...prev];
        next[editingCell.rowIdx] = {
          ...next[editingCell.rowIdx],
          [editingCell.field]: cellValue,
        };
        return next;
      });
    } catch (err) {
      toast.error(err.response?.data?.error || err.message);
    }
    setEditingCell(null);
  };

  const handleCellKeyDown = (e) => {
    if (e.key === "Enter") commitCellEdit();
    if (e.key === "Escape") setEditingCell(null);
  };

  const isPK = (field) => table.primaryKey.includes(field);

  const displayVal = (v) => {
    if (v === null || v === undefined)
      return (
        <span style={{ color: "#334155", fontStyle: "italic", fontSize: 11 }}>
          NULL
        </span>
      );
    const str = String(v);
    if (str.length > 40) return str.slice(0, 40) + "…";
    return str;
  };

  const pageNumbers = () => {
    const total5 = Math.min(5, totalPages);
    return [...Array(total5)].map((_, i) => {
      if (totalPages <= 5) return i + 1;
      if (page <= 3) return i + 1;
      if (page >= totalPages - 2) return totalPages - 4 + i;
      return page - 2 + i;
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* ── Toolbar ── */}
      <div className="toolbar">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
          <select
            value={searchField}
            onChange={(e) => setSearchField(e.target.value)}
            className="input-base"
            style={{ maxWidth: 150 }}
          >
            {table.fields.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input-base"
            style={{ width: 200 }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace" }}
          >
            {total.toLocaleString()} rows
          </span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="input-base"
          >
            {[25, 50, 100, 200].map((n) => (
              <option key={n} value={n}>
                {n}/page
              </option>
            ))}
          </select>
          <button
            onClick={() => setModal({ mode: "insert", row: null })}
            className="btn-primary"
          >
            + Insert Row
          </button>
          <button onClick={fetchRows} className="btn-ghost" title="Refresh">
            ↻
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {loading ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <span
              style={{
                color: "#64748b",
                fontFamily: "monospace",
                fontSize: 13,
              }}
            >
              Loading rows...
            </span>
          </div>
        ) : rows.length === 0 ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
            }}
          >
            <span
              style={{
                color: "#475569",
                fontFamily: "monospace",
                fontSize: 13,
              }}
            >
              No rows found
            </span>
          </div>
        ) : (
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}
          >
            <thead style={{ position: "sticky", top: 0, zIndex: 10 }}>
              <tr
                style={{
                  background: "#141c32",
                  borderBottom: "1px solid #1e2d4a",
                }}
              >
                <th className="th-cell" style={{ width: 50 }}>
                  #
                </th>
                {table.fields.map((field) => (
                  <th
                    key={field}
                    className="th-cell"
                    style={{ color: isPK(field) ? "#fbbf24" : "#94a3b8" }}
                  >
                    {field}
                    {isPK(field) && (
                      <span
                        style={{ marginLeft: 3, fontSize: 9, color: "#b45309" }}
                      >
                        PK
                      </span>
                    )}
                  </th>
                ))}
                <th
                  className="th-cell"
                  style={{
                    width: 80,
                    textAlign: "center",
                    position: "sticky",
                    right: 0,
                    background: "#141c32",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => (
                <tr key={rowIdx} className="tr-row">
                  <td
                    className="td-cell"
                    style={{ color: "#475569", fontFamily: "monospace" }}
                  >
                    {(page - 1) * pageSize + rowIdx + 1}
                  </td>
                  {table.fields.map((field) => {
                    const isEditing =
                      editingCell?.rowIdx === rowIdx &&
                      editingCell?.field === field;
                    const isPKField = isPK(field);
                    return (
                      <td
                        key={field}
                        className="td-cell"
                        style={{
                          maxWidth: 200,
                          cursor: isPKField ? "default" : "pointer",
                        }}
                        onDoubleClick={() =>
                          !isEditing && startCellEdit(rowIdx, field, row[field])
                        }
                        title={
                          !isEditing && !isPKField
                            ? "Double-click to edit"
                            : undefined
                        }
                      >
                        {isEditing ? (
                          <input
                            ref={cellInputRef}
                            className="cell-edit-input"
                            value={cellValue}
                            onChange={(e) => setCellValue(e.target.value)}
                            onBlur={commitCellEdit}
                            onKeyDown={handleCellKeyDown}
                          />
                        ) : (
                          <span
                            style={{
                              fontFamily: "monospace",
                              color: isPKField ? "#fbbf24cc" : "#cbd5e1",
                            }}
                          >
                            {displayVal(row[field])}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  {/* Actions */}
                  <td className="td-cell action-cell">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 4,
                      }}
                    >
                      <button
                        onClick={() => setModal({ mode: "edit", row })}
                        className="action-btn"
                        title="Edit row"
                        style={{ color: "#64748b" }}
                        onMouseEnter={(e) => (e.target.style.color = "#60a5fa")}
                        onMouseLeave={(e) => (e.target.style.color = "#64748b")}
                      >
                        ✎
                      </button>
                      <button
                        onClick={() => setDeleteTarget(row)}
                        className="action-btn"
                        title="Delete row"
                        style={{ color: "#64748b" }}
                        onMouseEnter={(e) => (e.target.style.color = "#f87171")}
                        onMouseLeave={(e) => (e.target.style.color = "#64748b")}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Pagination ── */}
      <div className="pagination-bar">
        <span
          style={{ fontSize: 11, color: "#64748b", fontFamily: "monospace" }}
        >
          Page {page} of {totalPages} · {total.toLocaleString()} rows
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
          {[
            { label: "«", action: () => setPage(1), disabled: page === 1 },
            {
              label: "‹",
              action: () => setPage((p) => p - 1),
              disabled: page === 1,
            },
          ].map((btn) => (
            <button
              key={btn.label}
              onClick={btn.action}
              disabled={btn.disabled}
              className="page-btn"
            >
              {btn.label}
            </button>
          ))}
          {pageNumbers().map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className="page-btn"
              style={{
                background: p === page ? "#2563eb" : "transparent",
                color: p === page ? "#fff" : "#94a3b8",
              }}
            >
              {p}
            </button>
          ))}
          {[
            {
              label: "›",
              action: () => setPage((p) => p + 1),
              disabled: page === totalPages,
            },
            {
              label: "»",
              action: () => setPage(totalPages),
              disabled: page === totalPages,
            },
          ].map((btn) => (
            <button
              key={btn.label}
              onClick={btn.action}
              disabled={btn.disabled}
              className="page-btn"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Modals ── */}
      {modal && (
        <RowModal
          mode={modal.mode}
          table={table}
          rowData={modal.row}
          onClose={() => setModal(null)}
          onSubmit={modal.mode === "insert" ? handleInsert : handleEdit}
        />
      )}
      {deleteTarget && (
        <ConfirmModal
          message={`Delete row where ${table.primaryKey.map((k) => `${k} = "${deleteTarget[k]}"`).join(" AND ")}?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default DataTable;
