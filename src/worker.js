// 私は「　　　」という。 — 二人の画面をつなぐ Worker
// /api/ping            : この場所で「つなぐ」機能が使えるかの確認
// /api/room/<番号>     : WebSocket。同じ番号の部屋に入った人どうしで、進み具合・辞典・選択を共有する
// それ以外             : public/ の静的ファイル（物語本体）

export class Room {
  constructor(ctx, env) {
    this.ctx = ctx;
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("expected websocket", { status: 426 });
    }
    // 一つの部屋に入れるのは4台まで（二人用だが、つなぎ直しの重なりに余裕を持たせる）
    if (this.ctx.getWebSockets().length >= 4) {
      return new Response("room is full", { status: 409 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id: crypto.randomUUID(), presence: null });
    this.broadcast();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    if (typeof message !== "string" || message.length > 16000) return;
    let m;
    try {
      m = JSON.parse(message);
    } catch {
      return;
    }
    if (m.t === "presence") {
      const a = ws.deserializeAttachment() || {};
      a.presence = m.p;
      ws.serializeAttachment(a);
      this.broadcast();
    } else if (m.t === "ping") {
      ws.send('{"t":"pong"}');
    }
  }

  async webSocketClose(ws) {
    this.broadcast(ws);
  }

  async webSocketError(ws) {
    this.broadcast(ws);
  }

  // 部屋にいる全員へ、全員の状態（presence）を配る
  broadcast(exclude) {
    const sockets = this.ctx.getWebSockets().filter((w) => w !== exclude);
    const peers = sockets.map((w) => {
      const a = w.deserializeAttachment() || {};
      return { peer: a.id, presence: a.presence };
    });
    for (const w of sockets) {
      const a = w.deserializeAttachment() || {};
      try {
        w.send(JSON.stringify({ t: "peers", me: a.id, peers }));
      } catch {}
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/ping") {
      return new Response("aitoha", { headers: { "cache-control": "no-store" } });
    }
    const m = url.pathname.match(/^\/api\/room\/([A-Za-z0-9_-]{1,40})$/);
    if (m) {
      const id = env.ROOMS.idFromName(m[1]);
      return env.ROOMS.get(id).fetch(request);
    }
    return env.ASSETS.fetch(request);
  },
};
