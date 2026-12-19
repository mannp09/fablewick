"""
Serves dist/ the way GitHub Pages serves the live site: mounted at
/fablewick/, a folder without its slash redirects, and an unknown address
gets 404.html with a 404 status. verify.py imports start(); run it directly
to look at the build by hand.
"""
import functools
import http.server
import socketserver
import threading
from pathlib import Path

DIST = Path(__file__).parent / "dist"
MOUNT = "/fablewick/"


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".webp": "image/webp",
        ".woff2": "font/woff2",
        ".js": "text/javascript",
    }

    def log_message(self, *args):
        pass

    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        if not path.startswith(MOUNT):
            return str(DIST / "__missing__")
        return super().translate_path("/" + path[len(MOUNT):])

    def send_error(self, code, message=None, explain=None):
        if code != 404:
            return super().send_error(code, message, explain)
        body = (DIST / "404.html").read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def handle_error(self, request, client_address):
        pass  # a browser leaving a page mid-download is not news


def start(port):
    server = Server(("127.0.0.1", port), functools.partial(Handler, directory=str(DIST)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


if __name__ == "__main__":
    start(8795)
    print(f"http://127.0.0.1:8795{MOUNT}")
    threading.Event().wait()
