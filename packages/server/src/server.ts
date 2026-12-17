/**
 * HTTP + WebSocket server: serves the built game from `staticDir` and runs the
 * online rooms on `/ws`, all from one port.
 */
import { createServer as createHttpServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { WebSocketServer, WebSocket } from 'ws';
import { DEFAULT_TIMINGS, Lobby, type Peer, type RoomTimings } from './rooms';
import type { ClientMessage, ServerMessage } from './protocol';

export interface ServerOptions {
  port: number;
  host?: string;
  /** Folder with the built client (index.html and assets). Omit to serve only `/ws`. */
  staticDir?: string;
  timings?: RoomTimings;
}

export interface RunningServer {
  port: number;
  lobby: Lobby;
  close(): Promise<void>;
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

/** Most messages a client may send per second before it is disconnected. */
const MAX_MESSAGES_PER_SECOND = 40;

export function startServer(opts: ServerOptions): Promise<RunningServer> {
  const lobby = new Lobby(opts.timings ?? DEFAULT_TIMINGS);
  const root = opts.staticDir ? resolve(opts.staticDir) : undefined;

  const http = createHttpServer((req, res) => {
    if (req.url === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, rooms: lobby.rooms.size }));
      return;
    }
    if (!root) {
      res.writeHead(404).end();
      return;
    }
    void serveStatic(root, req, res);
  });

  const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 16 * 1024 });
  const alive = new WeakMap<WebSocket, boolean>();

  wss.on('connection', (ws) => {
    alive.set(ws, true);
    ws.on('pong', () => alive.set(ws, true));
    const peer: Peer = {
      send(msg: ServerMessage) {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
      },
    };
    let windowStart = Date.now();
    let count = 0;
    ws.on('message', (data) => {
      const now = Date.now();
      if (now - windowStart > 1000) {
        windowStart = now;
        count = 0;
      }
      if (++count > MAX_MESSAGES_PER_SECOND) {
        ws.close(1008, 'Too many messages');
        return;
      }
      let msg: ClientMessage;
      try {
        msg = JSON.parse(String(data));
      } catch {
        peer.send({ type: 'error', message: 'Bad message.' });
        return;
      }
      if (!msg || typeof msg !== 'object' || typeof (msg as { type?: unknown }).type !== 'string') return;
      try {
        lobby.handle(peer, msg);
      } catch (e) {
        console.error('handler error', e);
        peer.send({ type: 'error', message: 'Something went wrong on the server.' });
      }
    });
    ws.on('close', () => lobby.disconnect(peer));
  });

  // Drop connections that stopped answering, so their seat is handed to a computer detective.
  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!alive.get(ws)) {
        ws.terminate();
        continue;
      }
      alive.set(ws, false);
      ws.ping();
    }
  }, 30_000);

  return new Promise((resolvePromise) => {
    http.listen(opts.port, opts.host ?? '127.0.0.1', () => {
      const addr = http.address();
      const port = typeof addr === 'object' && addr ? addr.port : opts.port;
      resolvePromise({
        port,
        lobby,
        close: () =>
          new Promise<void>((done) => {
            clearInterval(heartbeat);
            lobby.close();
            for (const ws of wss.clients) ws.terminate();
            wss.close(() => http.close(() => done()));
          }),
      });
    });
  });
}

async function serveStatic(root: string, req: IncomingMessage, res: ServerResponse) {
  try {
    const url = new URL(req.url ?? '/', 'http://x');
    let file = normalize(join(root, decodeURIComponent(url.pathname)));
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    let info = await stat(file).catch(() => undefined);
    if (info?.isDirectory()) {
      file = join(file, 'index.html');
      info = await stat(file).catch(() => undefined);
    }
    if (!info) {
      res.writeHead(404).end('Not found');
      return;
    }
    const type = TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream';
    // Built assets have hashed names and never change; index.html must always be fresh.
    const hashed = /-[A-Za-z0-9_-]{8}\.(js|css)$/.test(file);
    const cache = hashed ? 'public, max-age=31536000, immutable' : 'no-cache';
    res.writeHead(200, { 'content-type': type, 'cache-control': cache, 'content-length': info.size });
    res.end(await readFile(file));
  } catch {
    res.writeHead(500).end();
  }
}
