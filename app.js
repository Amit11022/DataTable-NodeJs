const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// View Engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Static Files
app.use(express.static(path.join(__dirname, "public")));

// Cached MongoDB Connection (safe for serverless)
let cachedPromise = null;

function getMongoUri() {
  const envUri = (process.env.MONGO_URI || process.env.MONGODB_URI || "").trim();
  if (envUri) return envUri;
  // Use localhost fallback only during local development
  if (!process.env.VERCEL) return "mongodb://127.0.0.1:27017/productDB";
  return null;
}

async function connectDB() {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("Database is not configured yet (set MONGO_URI in Vercel environment variables).");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000
      })
      .catch((err) => {
        cachedPromise = null;
        throw err;
      });
  }

  return cachedPromise;
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    req.dbError = null;
  } catch (err) {
    req.dbError = err.message || "Unable to connect to MongoDB.";
  }
  next();
});

// Routes
app.use("/", require("./routes/productRoute"));

// Export for Vercel serverless
module.exports = app;

// Start server only when run directly (local dev)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server Running on http://localhost:${PORT}`);
  });
}
