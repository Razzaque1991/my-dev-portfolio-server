require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const projectRoutes = require("./routes/projectRoutes");
const commentRoutes = require("./routes/commentRoutes"); // <-- add this
const path = require("path");
const fs = require("fs");

const app = express();
const port = process.env.PORT || 5000;

// create uploads folder if not exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use("/uploads", express.static(uploadDir));

const client = new MongoClient(process.env.MONGO_URI);

async function run() {
  try {
    await client.connect();
    console.log("✅ MongoDB connected");

    const db = client.db("portfolioDB");

    app.use("/api/projects", projectRoutes(db));
    app.use("/api/comments", commentRoutes(db));  // <-- add this line

    app.get("/", (req, res) => {
      res.send("✅ Backend is running...");
    });

    app.listen(port, () => console.log(`🚀 Server running at http://localhost:${port}`));
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
  }
}

run();
