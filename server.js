/* Servidor mínimo para probar la app en tu PC. Uso:  node server.js
   Después abrí http://localhost:3000 en el navegador. (Ctrl + C para detenerlo.) */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const archivo = path.join(__dirname, url === '/' ? 'index.html' : url);
  // Seguridad: no permitir salir de esta carpeta
  if (!archivo.startsWith(__dirname)) { res.writeHead(403); return res.end('Prohibido'); }
  fs.readFile(archivo, (err, datos) => {
    if (err) { res.writeHead(404); return res.end('No encontrado'); }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(datos);
  });
}).listen(PORT, () => console.log('App lista en http://localhost:' + PORT));
