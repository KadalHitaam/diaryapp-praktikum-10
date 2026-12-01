import "dotenv/config";
import express from "express";
import cors from "cors";
import { db } from "./db.js";
import { auth } from "./auth.js";
import { diaries } from "./diaries.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "64kb" }));

app.get("/health", async (req, res) => {
  await db.query("SELECT 1");
  return res.json({ status: "ok" });
});

app.use("/api/auth", auth);
app.use("/api/diaries", diaries);
app.use((req, res) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan" });
});
app.use((err, req, res, next) => {
  console.error(err);
  const status =
    Number.isInteger(err.status) && err.status >= 400 && err.status < 500
      ? err.status
      : 500;
  return res
    .status(status)
    .json({ message: status === 400 ? "JSON tidak valid" : "Request gagal" });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`Diary API 10 aktif pada port ${port}`);
});
