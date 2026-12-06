"""
target.py - small server for the SIS 4 load test.
Based on the Week 12 practice target.py, with two changes:
  1. WORKERS: 5 -> 10
  2. new slow endpoint /report (0.5 s) that shares the same worker pool

Run it:   python target.py
It listens on http://127.0.0.1:8000
"""
import json
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

WORKERS = 10          # how many requests the server works on at once (was 5)
WORK_SECONDS = 0.05   # normal request: /items, /items/<id>
SLOW_SECONDS = 0.5    # slow request: /report (new)

gate = threading.Semaphore(WORKERS)


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        work = SLOW_SECONDS if self.path.startswith("/report") else WORK_SECONDS
        with gate:                      # only WORKERS requests get through at a time
            time.sleep(work)
            body = json.dumps({"ok": True, "path": self.path}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

    def log_message(self, *args):
        pass                            # quiet, so you can watch Locust instead


class QuietServer(ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        # Locust closes its connections when a run stops -> BrokenPipe / reset.
        # That is normal, so we do not print a traceback for it.
        import sys
        if isinstance(sys.exc_info()[1], (BrokenPipeError, ConnectionResetError)):
            return
        super().handle_error(request, client_address)


if __name__ == "__main__":
    avg = 0.9 * WORK_SECONDS + 0.1 * SLOW_SECONDS
    print("listening on http://127.0.0.1:8000")
    print(f"theoretical capacity for the 60/30/10 mix: {WORKERS} / {avg:.3f} s = "
          f"{WORKERS / avg:.0f} requests per second")
    QuietServer(("127.0.0.1", 8000), Handler).serve_forever()
