"""Serve a staged Studio build on loopback without starting Vercel functions."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from urllib.parse import urlsplit


class Preview(SimpleHTTPRequestHandler):
    def end_headers(self):
        for key, value in self.server.shared_headers:
            self.send_header(key, value)
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self):
        path = urlsplit(self.path).path
        if path in self.server.redirects:
            self.send_response(302)
            self.send_header("Location", self.server.redirects[path])
            self.end_headers()
            return
        if path in self.server.pages:
            self.path = path + ".html"
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("stage", type=Path)
    parser.add_argument("--port", type=int, default=8946)
    args = parser.parse_args()
    public = args.stage.resolve() / "public"
    config = json.loads((public.parent / "vercel.json").read_text())
    if not (public / "index.html").is_file():
        parser.error("Expected a staged public/index.html")
    ThreadingHTTPServer.request_queue_size = 128
    with ThreadingHTTPServer(("127.0.0.1", args.port), partial(Preview, directory=str(public))) as server:
        server.pages = {"/" + page.stem for page in public.glob("*.html")}
        server.redirects = {r["source"]: r["destination"] for r in config["redirects"]}
        server.shared_headers = [(h["key"], h["value"]) for r in config["headers"]
                                 if r["source"] == "/(.*)" for h in r["headers"]]
        print(f"Studio preview at http://127.0.0.1:{server.server_port}/", flush=True)
        server.serve_forever()
