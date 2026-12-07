import http from "node:http";
import { connectDB } from "./config/db.js";
import { CORS_HEADERS, sendJson } from "./middleware/http.js";
import { routeApi } from "./routes/index.js";

const PORT = Number(process.env.PORT ?? 4000);

await connectDB();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);
  const method = (req.method ?? "GET").toUpperCase();

  if (method === "OPTIONS") {
    res.writeHead(204, CORS_HEADERS);
    res.end();
    return;
  }

  if (!url.pathname.startsWith("/api/")) {
    return sendJson(res, {
      name: "JB Jabalpur Breaking Backend API",
      status: "running",
      health: "/api/health",
    });
  }

  try {
    await routeApi(req, res, url);
  } catch (err) {
    console.error("[Backend Error]", err);
    sendJson(res, { error: "Internal Server Error" }, 500);
  }
});

server.listen(PORT, () => {
  console.log(`[JB News Backend] Running at http://localhost:${PORT}/api/health`);
});
