"""
server.py — Servidor HTTP para GP Player
Sirve los archivos estáticos + API de transcripción de audio a bajo GP5.

Uso:
    python server.py          # inicia en http://localhost:3000
    python server.py 8080     # puerto personalizado
"""


import os
import sys
import json
import socketserver
from pathlib import Path
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse

STATIC_DIR = Path(__file__).parent

# ── MIME types ───────────────────────────────────────────────────────────────
MIME = {
    '.html': 'text/html; charset=utf-8',
    '.css':  'text/css; charset=utf-8',
    '.js':   'application/javascript; charset=utf-8',
    '.json': 'application/json',
    '.sf2':  'application/octet-stream',
    '.gp':   'application/octet-stream',
    '.gp5':  'application/octet-stream',
    '.png':  'image/png',
    '.ico':  'image/x-icon',
}

class Handler(BaseHTTPRequestHandler):

    def do_OPTIONS(self):
        self._send_cors()
        self.end_headers()

    def do_GET(self):
        p = urlparse(self.path).path
        self._serve_static(p)

    def do_POST(self):
        self.send_error(404, "Not Found")

    # ── STATIC FILES ────────────────────────────────────────────────────────

    def _serve_static(self, path):
        if path == '/':
            path = '/index.html'
        fp = STATIC_DIR / path.lstrip('/')
        # Prevent directory traversal
        try:
            fp.relative_to(STATIC_DIR)
        except ValueError:
            return self.send_error(403, "Forbidden")

        if fp.is_file():
            data = fp.read_bytes()
            mime = MIME.get(fp.suffix.lower(), 'application/octet-stream')
            self._send_cors()
            self.send_response(200)
            self.send_header('Content-Type', mime)
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        else:
            self.send_error(404)

    # ── HELPERS ─────────────────────────────────────────────────────────────

    def _send_cors(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')


# ── SERVER ──────────────────────────────────────────────────────────────────

class _ThreadedServer(socketserver.ThreadingMixIn, HTTPServer):
    daemon_threads = True

def main():
    import sys
    # Force UTF-8 output on Windows to avoid cp1252 encoding errors
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')

    port = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    srv  = _ThreadedServer(('', port), Handler)
    print(f'GP Player  ->  http://localhost:{port}')
    print(f'Para detener: Ctrl+C\n')
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print('\nServidor detenido.')

if __name__ == '__main__':
    main()
