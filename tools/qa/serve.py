"""Serves site/ on a local port for the QA scripts."""
import functools, http.server, threading
from pathlib import Path

SITE = Path(__file__).resolve().parents[2] / 'site'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

def serve(port):
    httpd = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Quiet, directory=str(SITE)))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd
