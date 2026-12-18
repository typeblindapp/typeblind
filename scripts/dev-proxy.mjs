// Zero-dependency local reverse proxy — serves the TypeBlind app and the
// Stateinik blog behind a SINGLE origin, so /blog works same-origin exactly
// like production (edge proxy). No install needed.
//
//   http://localhost:8080/         → TypeBlind app        (127.0.0.1:3000)
//   http://localhost:8080/blog/... → Stateinik blog       (127.0.0.1:3002)
//   ws  ://localhost:8080/...      → TypeBlind websockets  (127.0.0.1:3001)
//
// Run all three, then open http://localhost:8080:
//   1) TypeBlind:  npm start                       (this repo)
//   2) Blog:       npm run dev                      (…/stateinik-engine, port 3002)
//   3) Proxy:      node scripts/dev-proxy.mjs       (this file)
import http from "node:http";
import net from "node:net";

const PORT = Number(process.env.PROXY_PORT) || 8080;
const APP = { host: "127.0.0.1", port: 3000 }; // TypeBlind HTTP
const APP_WS = { host: "127.0.0.1", port: 3001 }; // TypeBlind websockets
const BLOG = { host: "127.0.0.1", port: 3002 }; // Stateinik blog (basePath /blog)

const isBlog = (url = "/") =>
  url === "/blog" || url.startsWith("/blog/") || url.startsWith("/blog?");

const server = http.createServer((req, res) => {
  const upstream = isBlog(req.url) ? BLOG : APP;
  const proxyReq = http.request(
    {
      host: upstream.host,
      port: upstream.port,
      method: req.method,
      path: req.url,
      // Keep the original headers (Host: localhost:8080) so both apps share the
      // same-origin cookies — the theme `prefs` cookie syncs across them.
      headers: req.headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode ?? 502, proxyRes.headers);
      proxyRes.pipe(res);
    },
  );
  proxyReq.on("error", (err) => {
    const which = upstream === BLOG ? "blog (:3002)" : "app (:3000)";
    res.writeHead(502, { "content-type": "text/plain" });
    res.end(`Dev proxy: ${which} is not reachable — is it running?\n${err.message}`);
  });
  req.pipe(proxyReq);
});

// Forward WebSocket upgrades (multiplayer runs on the app's WS port).
server.on("upgrade", (req, socket, head) => {
  const upstream = isBlog(req.url) ? BLOG : APP_WS;
  const up = net.connect(upstream.port, upstream.host, () => {
    up.write(
      `${req.method} ${req.url} HTTP/1.1\r\n` +
        Object.entries(req.headers)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
          .join("\r\n") +
        "\r\n\r\n",
    );
    if (head && head.length) up.write(head);
    up.pipe(socket);
    socket.pipe(up);
  });
  up.on("error", () => socket.destroy());
  socket.on("error", () => up.destroy());
});

server.listen(PORT, () => {
  console.log(`Dev proxy listening on http://localhost:${PORT}`);
  console.log(`  /blog/* → 127.0.0.1:3002 (blog)`);
  console.log(`  /*      → 127.0.0.1:3000 (app), ws → :3001`);
});
