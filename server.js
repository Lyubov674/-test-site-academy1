// Минимальный сервер для предпросмотра сайта.
// Поддерживает аргументы: --host <адрес> --port <порт>
const http = require("http");
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
function argValue(name, def) {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : def;
}
const HOST = argValue("--host", "127.0.0.1");
const PORT = parseInt(argValue("--port", "7100"), 10);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
};

const root = __dirname;
http
  .createServer((req, res) => {
    let urlPath = decodeURIComponent(req.url.split("?")[0]);
    if (urlPath === "/") urlPath = "/index.html";
    // служебная папка .git не отдаётся наружу - там служебные данные и доступы
    if (urlPath.startsWith("/.git") || urlPath.includes("/.git/")) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    const file = path.join(root, path.normalize(urlPath));
    if (!file.startsWith(root)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404);
        return res.end("Not found");
      }
      res.writeHead(200, {
        "Content-Type": MIME[path.extname(file)] || "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "strict-origin-when-cross-origin",
      });
      res.end(data);
    });
  })
  .listen(PORT, HOST, () => {
    console.log(`Сайт запущен: http://${HOST}:${PORT}/`);
  });
