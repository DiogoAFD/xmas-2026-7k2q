# Servidor local de desenvolvimento: só serve os ficheiros do site (nunca tools/ nem .git/).
import http.server, sys, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BLOCK = ('/tools', '/.git', '/node_modules')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def do_GET(self):
        p = self.path.split('?')[0].lower()
        if p.startswith(BLOCK) or p.endswith(('.md', '.json')) and p != '/manifest.json':
            self.send_error(404); return
        super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8080), H).serve_forever()
