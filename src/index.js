import express from "express";
import { matchRouter } from "./routes/matches.js";
import http from "http";
import { attachWebSocketServer } from "./ws/server.js";

const PORT = process.env.PORT || 8000;
const HOST = process.env.HOST || '0.0.0.0';

const app = express();

const server = http.createServer(app);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello from Athlix!");
});

app.use("/matches", matchRouter);

const {broadcastMatchUpdate} = attachWebSocketServer(server);
app.locals.broadcastMatchUpdate = broadcastMatchUpdate;

server.listen(PORT, HOST, () => {
  const baseUrl = HOST === '0.0.0.0' ? `http://localhost:${PORT}` : `http://${HOST}:${PORT}`;
  console.log(`Server listening at ${baseUrl}`);
  console.log(`WebSocket server listening at ${baseUrl.replace('http://', 'ws://')}/ws`);
});