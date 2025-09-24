import express from "express";
import multer from "multer";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const app = express();
const upload = multer({ dest: "uploads/" });
app.use(cors());
app.use(express.json());

// Database init
let db;
(async () => {
  db = await open({
    filename: "civil_reports.db",
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY,
      hash TEXT UNIQUE,
      issueId TEXT,
      filename TEXT
    )
  `);
})();

// Upload endpoint
app.post("/upload", upload.single("image"), async (req, res) => {
  const { hash, issueId } = req.body;
  const filename = req.file.filename;

  try {
    const existing = await db.get("SELECT * FROM images WHERE hash = ?", [hash]);

    if (existing) {
      return res.json({
        message: `❌ Duplicate image! Already linked to Report ID: ${existing.issueId}`
      });
    }

    await db.run("INSERT INTO images (hash, issueId, filename) VALUES (?, ?, ?)", [
      hash,
      issueId,
      filename
    ]);
    return res.json({ message: `✅ Uploaded and linked to Report ID: ${issueId}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Fetch all reports
app.get("/reports", async (req, res) => {
  try {
    const rows = await db.all("SELECT * FROM images ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a report
app.delete("/reports/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const report = await db.get("SELECT * FROM images WHERE id = ?", [id]);
    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    // Delete file from uploads folder
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const filePath = path.join(__dirname, "uploads", report.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove from DB
    await db.run("DELETE FROM images WHERE id = ?", [id]);
    res.json({ message: `🗑️ Report ID ${report.issueId} deleted successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Serve uploaded images
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on http://localhost:${PORT}`));
