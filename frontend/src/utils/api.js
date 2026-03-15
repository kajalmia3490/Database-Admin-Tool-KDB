import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

export const getDatabases = () => API.get("/databases").then((r) => r.data);
export const getTables    = () => API.get("/tables").then((r) => r.data);
export const getHealth    = () => API.get("/health").then((r) => r.data);

export const getRows = (db, table, params) =>
  API.get(`/${db}/tables/${table}/rows`, { params }).then((r) => r.data);

export const insertRow = (db, table, data) =>
  API.post(`/${db}/tables/${table}/rows`, data).then((r) => r.data);

export const updateRow = (db, table, pkValues, updates) =>
  API.put(`/${db}/tables/${table}/rows`, { pkValues, updates }).then((r) => r.data);

export const deleteRow = (db, table, pkValues) =>
  API.delete(`/${db}/tables/${table}/rows`, { data: { pkValues } }).then((r) => r.data);

export const updateCell = (db, table, pkValues, field, value) =>
  API.patch(`/${db}/tables/${table}/cell`, { pkValues, field, value }).then((r) => r.data);
