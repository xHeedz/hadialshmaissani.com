"""Serves site/ the way GitHub Pages does: /projects answers with projects.html. Run it to preview: python3 tools/qa/serve.py [port]"""
import functools, http.server, sys, threading
from pathlib import Path

SITE = Path(__file__).resolve().parents[2] / 'site'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def translate_path(self, path):
        p = super().translate_path(path)
        return p + '.html' if Path(p + '.html').is_file() else p

def serve(port):
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Quiet, directory=str(SITE)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8126
    serve(port)
    print(f'http://localhost:{port}')
    threading.Event().wait()
