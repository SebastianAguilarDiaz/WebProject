/**
 * FILE: server.js
 * PURPOSE: Bootstraps the Express backend that serves JSON APIs to the React frontend. It loads environment variables, configures CORS and express-session with environment-aware cookies, establishes the MongoDB connection with a URI that always includes an explicit database name, mounts static assets and all route modules, and starts the HTTP listener. It also provides a health check, JSON error handling, and a JSON 404 fallback.
 * CONTEXT: This is the application entry point at the top of the backend layer. It calls connectDB from config/db.js during startup and delegates endpoint logic to the route modules under src/routes, which in turn use the service modules and Mongoose models.
 */

import express from "express";
import cors from "cors";
import session from "express-session";
import principalRoutes from "./src/routes/principalRoutes.js";
import opportunityRoutes from "./src/routes/opportunityRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import authJwtRoutes from "./src/routes/authJwtRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import { loadEnvFile } from "node:process";
import { connectDB } from "./config/db.js";

// Load .env before any configuration value is read.
loadEnvFile();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === "production";
const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:5173";

// Render terminates TLS before the request reaches Node.
app.set("trust proxy", 1);

// Cross-origin requests from the frontend must carry the session cookie.
app.use(cors({
  origin: allowedOrigin,
  credentials: true
}));

// Parse URL-encoded bodies (legacy form compatibility) and JSON bodies (API).
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session authentication. The only change from the original flow is the
// environment-aware cookie configuration required by two Render domains.
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24,
    secure: isProd,
    sameSite: isProd ? "none" : "lax"
  }
}));

const dbuser = process.env.DB_USER;
const dbpassword = process.env.DB_PASSWORD;
const dbName = process.env.DB_NAME || "WebProject";

// Atlas connection strings copied from the dashboard often end with
// "mongodb.net/?retryWrites=..." and have no database path. Mongoose would
// connect to its default "test" database and every page would look empty.
// Keep an explicit database name when the URI does not include one.
/**
 * withDatabaseName
 * Objective: Guarantee that a copied Atlas connection string without a database path does not silently connect to Mongoose's default "test" database, which would make every page appear empty.
 * Input: uri: string — a MongoDB connection string from the environment, optionally containing a path and/or a "?" query string.
 * Output: string — the unchanged URI when it already contains a database path, otherwise the same URI with the configured dbName inserted before its query string.
 */
const withDatabaseName = (uri) => {
  const separator = uri.indexOf("?");
  const base = separator === -1 ? uri : uri.slice(0, separator);
  const query = separator === -1 ? "" : uri.slice(separator);
  const path = base.replace(/^mongodb(\+srv)?:\/\/[^/]+/, "");

  if (path.replace(/^\//, "")) return uri;
  return `${base.replace(/\/$/, "")}/${dbName}${query}`;
};

// Prefer MONGODB_URI. The fallback keeps the original Atlas URI unchanged.
const legacyUri = `mongodb://${dbuser}:${dbpassword}@ac-cdtiaqo-shard-00-00.nk1sl9s.mongodb.net:27017,ac-cdtiaqo-shard-00-01.nk1sl9s.mongodb.net:27017,ac-cdtiaqo-shard-00-02.nk1sl9s.mongodb.net:27017/${dbName}?ssl=true&replicaSet=atlas-11qq4b-shard-0&authSource=admin`;
const mongoUrl = process.env.MONGODB_URI
  ? withDatabaseName(process.env.MONGODB_URI)
  : legacyUri;

connectDB(mongoUrl);

// Static assets are kept for legacy JWT helpers and are harmless for the API.
app.use("/css", express.static("./public/css"));
app.use("/js", express.static("./public/js"));
app.use("/images", express.static("./public/images"));

// Lightweight readiness endpoint.
/**
 * GET /api/health
 * Objective: Provide a lightweight readiness endpoint so deployment platforms and monitors can verify that the Node process is up without touching the database.
 * Input: req: express.Request — the incoming HTTP request (unused); res: express.Response — the response object used to send the JSON payload.
 * Output: void — replies to the client with HTTP 200 and the JSON body { status: "ok" }.
 */
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Session auth API.
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Legacy JWT API (kept as documented legacy, not used by React).
app.use("/api/auth-jwt", authJwtRoutes);

// REST endpoints migrated from the EJS page routes.
app.use("/api", principalRoutes);
app.use("/api", opportunityRoutes);

// Consistent JSON errors.
/**
 * errorHandler
 * Objective: Catch errors passed through the middleware chain and return a consistent JSON error instead of an HTML error page or an unhandled exception.
 * Input: err: Error — the error forwarded by an earlier middleware or route; req: express.Request — the request that caused it (unused); res: express.Response — the response used for the reply; next: express.NextFunction — the continuation callback (unused).
 * Output: void — logs the error to the console and sends HTTP 500 with the JSON body { error: "Internal server error" } to the client.
 */
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

// Any unmatched API route returns JSON instead of rendering EJS.
/**
 * notFoundHandler
 * Objective: Ensure that requests to unmatched API paths receive a JSON 404 response instead of a rendered EJS page or an empty response.
 * Input: req: express.Request — the incoming request that matched no earlier route; res: express.Response — the response object used for the reply.
 * Output: void — sends HTTP 404 with the JSON body { error: "Not found" } to the client.
 */
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Render requires listening on 0.0.0.0 and using its injected PORT.
app.listen(PORT, "0.0.0.0", () => {
  console.log("Listening to port " + PORT);
  console.log(`http://localhost:${PORT}`);
});
