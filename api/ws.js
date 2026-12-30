// The lobby relay: passes each player's current state to the others. Nothing is stored.
// It lives in memory, so players on different server instances don't see each other here;
// the page keeps a direct browser-to-browser route as well, which covers that.
import http from "node:http";
import { createHmac, randomBytes } from "node:crypto";
import { WebSocketServer } from "ws";

const groups = new Map();                        // lobby name -> Map(player id -> player)
const salt = randomBytes(16);
const MAX_PLAYERS = 100, MAX_PER_SECOND = 90;

const server = http.createServer((req, res) => { res.writeHead(426, { "content-type": "text/plain" }); res.end("Blitz relay: WebSocket only\n"); });
const wss = new WebSocketServer({ server, maxPayload: 6144 });

// Devices behind one router arrive from one address. Players are only told whether it matches
// theirs, through a code made with a secret that never leaves this process.
function network(req) {
  let a = String(req.headers["x-real-ip"] || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim().replace(/^::ffff:/, "");
  if (a.includes(":")) a = a.split(":").slice(0, 4).join(":");
  return createHmac("sha256", salt).update(a).digest("hex").slice(0, 12);
}
const allowed = (origin, host) => { try { const h = new URL(origin).host; return h === host || h === "anasghazi.github.io"; } catch { return false; } };
const give = (ws, text) => { if (ws.readyState === 1 && ws.bufferedAmount < 65536) ws.send(text); };

wss.on("connection", (ws, req) => {
  if (!allowed(req.headers.origin, req.headers.host)) return ws.close(1008);
  const net = network(req);
  let me = null, group = null, count = 0, second = 0;
  const shy = setTimeout(() => { if (!me) ws.close(1008); }, 10000);

  ws.on("message", data => {
    const now = Date.now();
    if (now - second > 1000) { second = now; count = 0; }
    if (++count > MAX_PER_SECOND) return;
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m || typeof m !== "object") return;

    if (!me) {                                   // first message: who and where
      if (!/^[0-9a-f]{16}$/.test(m.id) || !/^[0-9a-f]{16}$/.test(m.key) || !/^[A-Za-z0-9-]{1,60}$/.test(m.group)) return ws.close(1008);
      group = groups.get(m.group); if (!group) groups.set(m.group, group = new Map());
      const old = group.get(m.id);
      if (old ? old.key !== m.key : group.size >= MAX_PLAYERS) return ws.close(1008);   // an id belongs to whoever brought its key
      me = old || { id: m.id, key: m.key, n: 0, last: null, wide: 0, gist: "" };
      const before = old && old.ws;
      Object.assign(me, { ws, net, name: m.group }); group.set(m.id, me);
      give(ws, JSON.stringify({ net }));
      if (before) before.close(1000);
      for (const p of group.values()) if (p !== me && p.last) give(ws, p.last);
      return;
    }
    if (me.ws !== ws || !Number.isFinite(m.n) || m.n <= me.n || !m.s || typeof m.s !== "object") return;
    me.n = m.n; me.away = !!m.s.a;
    me.last = JSON.stringify({ id: me.id, n: m.n, s: m.s, net });
    // Match traffic goes to the opponent at full rate; the others only need the gist now and then.
    const s = m.s, gist = JSON.stringify([s.n, s.st, s.w, s.a, s.nh, s.k, s.b, s.mu]);
    const wide = s.st !== "match" || gist !== me.gist || now - me.wide > 1500;
    if (wide) { me.wide = now; me.gist = gist; for (const p of group.values()) if (p !== me) give(p.ws, me.last); }
    else { const p = group.get(s.w); if (p && p !== me) give(p.ws, me.last); }
  });
  ws.on("close", () => {
    clearTimeout(shy);
    if (!me || me.ws !== ws) return;             // already replaced by a newer connection
    group.delete(me.id); if (!group.size) groups.delete(me.name);
    if (!me.away) for (const p of group.values()) give(p.ws, JSON.stringify({ bye: me.id }));
  });
  ws.on("error", () => {});
});

export default server;
