import http from "node:http";
import { handleRequest } from "./app.js";

const port = Number(process.env.PORT ?? 3000);

const server = http.createServer(async (request, response) => {
  try {
    const body = await readJsonBody(request);
    const result = await handleRequest(request.method, new URL(request.url, "http://localhost").pathname, body);
    response.writeHead(result.statusCode, result.headers);
    response.end(JSON.stringify(result.body));
  } catch (error) {
    response.writeHead(400, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: error.message }));
  }
});

server.listen(port, () => {
  console.log(`HVAC predictive maintenance API listening on http://localhost:${port}`);
});

async function readJsonBody(request) {
  if (!["POST", "PUT", "PATCH"].includes(request.method)) return null;

  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}
