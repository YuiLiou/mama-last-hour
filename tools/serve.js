/* 在自己電腦上試玩，不需要安裝任何套件。
     npm start             只有這台電腦連得到，網址是 http://localhost:8790
     npm start -- --lan    同一個 Wi-Fi 的手機也連得到
   換 port：PORT=9000 npm start */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), PORT = +process.env.PORT || 8790, LAN = process.argv.includes('--lan');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon' };
http.createServer((q, s) => {
  let p; try { p = decodeURIComponent(q.url.split('?')[0]); } catch { p = '/?'; }
  const file = path.join(ROOT, p === '/' ? 'index.html' : p), type = TYPE[path.extname(file)];
  /* 只給網頁用得到的檔案，不給資料夾外面和隱藏的檔案 */
  if (!type || !file.startsWith(ROOT + path.sep) || /[\\/]\./.test(p)) { s.writeHead(404); return s.end(); }
  fs.readFile(file, (e, b) => { s.writeHead(e ? 404 : 200, { 'Content-Type': type, 'Cache-Control': 'no-store' }); s.end(e ? '' : b); });
}).listen(PORT, LAN ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`試玩：http://localhost:${PORT}`);
  if (LAN) for (const a of Object.values(os.networkInterfaces()).flat()) if (a.family === 'IPv4' && !a.internal) console.log(`手機：http://${a.address}:${PORT}`);
});
