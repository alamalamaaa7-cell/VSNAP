const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "0.0.0.0";
const port = Number(process.env.PORT || 3000);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((request, response) => {
    const parsedUrl = parse(request.url, true);
    handle(request, response, parsedUrl);
  });

  const io = new Server(httpServer, {
    path: "/socket.io",
    transports: ["websocket", "polling"],
    cors: { origin: true, credentials: true }
  });

  global.__snaplamIO = io;

  io.on("connection", (socket) => {
    socket.emit("system:ready", { connectedAt: new Date().toISOString() });
  });

  httpServer.listen(port, hostname, () => {
    console.log(`> SnapLam ready on http://${hostname}:${port}`);
  });
});