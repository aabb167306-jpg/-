import http from "node:http";
import { readFile } from "node:fs/promises";
import { Room, Server } from "@colyseus/core";
import { MapSchema, Schema, type } from "@colyseus/schema";
import { WebSocketTransport } from "@colyseus/ws-transport";

class Player extends Schema {
  constructor() {
    super();
    this.lane = 0;
    this.speed = 0;
    this.distance = 0;
  }
}

type("number")(Player.prototype, "lane");
type("number")(Player.prototype, "speed");
type("number")(Player.prototype, "distance");

class RaceState extends Schema {
  constructor() {
    super();
    this.players = new MapSchema();
  }
}

type({ map: Player })(RaceState.prototype, "players");

class RaceRoom extends Room {
  maxClients = 4;

  onCreate() {
    this.setState(new RaceState());
    this.onMessage("drive", (client, data) => {
      const player = this.state.players.get(client.sessionId);
      if (!player || !data || typeof data !== "object") return;

      const lane = Number(data.lane);
      const speed = Number(data.speed);
      const distance = Number(data.distance);

      if (Number.isFinite(lane)) {
        player.lane = Math.max(-1.3, Math.min(1.3, lane));
      }
      if (Number.isFinite(speed)) {
        player.speed = Math.max(0, Math.min(220, speed));
      }
      if (Number.isFinite(distance)) {
        player.distance = Math.max(0, distance);
      }
    });
  }

  onJoin(client) {
    this.state.players.set(client.sessionId, new Player());
  }

  onLeave(client) {
    this.state.players.delete(client.sessionId);
  }
}

const port = Number(process.env.PORT || 2567);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const httpServer = http.createServer((_req, res) => {
  const pathname = new URL(_req.url || "/", "http://localhost").pathname;

  if (pathname === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    res.end("ok");
    return;
  }

  if (pathname === "/" && (_req.method === "GET" || _req.method === "HEAD")) {
    res.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache"
    });
    res.end(_req.method === "HEAD" ? undefined : gameHtml);
    return;
  }

  res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

const gameHtml = await readFile(new URL("../index.html", import.meta.url));
const gameServer = new Server({
  transport: new WebSocketTransport({ server: httpServer })
});
gameServer.define("race", RaceRoom);

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`Racing server listening on ${port}`);
});
