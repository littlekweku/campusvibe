import json
import os
import time
from collections import defaultdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

DB_URL = os.environ.get("postgresql://postgres:mrokyereWthem%24ney@db.qtgurptxccpbcsdwelme.supabase.co:5432/postgres", "").strip()
FALLBACK_EVENTS = []
FALLBACK_VIBES = []
FALLBACK_CHAT = []
RATE_WINDOW = 60.0
RATE_MAX = 40
RATE_BUCKETS = defaultdict(list)

try:
    import psycopg
except ImportError:
    psycopg = None


def rate_limited(ip):
    now = time.time()
    recent = [t for t in RATE_BUCKETS[ip] if now - t < RATE_WINDOW]
    recent.append(now)
    RATE_BUCKETS[ip] = recent
    return len(recent) > RATE_MAX


def get_conn():
    if not DB_URL or psycopg is None:
        return None
    return psycopg.connect(DB_URL)


def init_db():
    conn = get_conn()
    if not conn:
        return
    with conn:
        with conn.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS events (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    cat TEXT NOT NULL,
                    campus TEXT NOT NULL,
                    venue TEXT NOT NULL,
                    when_txt TEXT NOT NULL,
                    entry_txt TEXT NOT NULL,
                    description TEXT NOT NULL,
                    fires INTEGER NOT NULL DEFAULT 1,
                    author TEXT NOT NULL DEFAULT '@student',
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS vibes (
                    id TEXT PRIMARY KEY,
                    author TEXT NOT NULL DEFAULT '@student',
                    mood TEXT NOT NULL DEFAULT '🔥 Lit',
                    msg TEXT NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS chat_messages (
                    id TEXT PRIMARY KEY,
                    author TEXT NOT NULL DEFAULT '@student',
                    msg TEXT NOT NULL,
                    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                )
            """)


class Handler(BaseHTTPRequestHandler):
    def _send_json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send_json(204, {})

    def do_GET(self):
        ip = self.client_address[0] if self.client_address else "local"
        if rate_limited(ip):
            self._send_json(429, {"error": "Rate limit exceeded"})
            return

        path = urlparse(self.path).path
        conn = get_conn()

        if path == "/api/events":
            if not conn:
                self._send_json(200, {"events": FALLBACK_EVENTS[:100]})
                return
            with conn:
                with conn.cursor() as cur:
                    cur.execute(
                        "SELECT id, title, cat, campus, venue, when_txt, entry_txt, description, fires, author "
                        "FROM events ORDER BY created_at DESC LIMIT 100"
                    )
                    rows = cur.fetchall()
            events = [
                {
                    "id": r[0], "title": r[1], "cat": r[2], "campus": r[3],
                    "venue": r[4], "when": r[5], "entry": r[6], "desc": r[7],
                    "fires": r[8], "author": r[9],
                }
                for r in rows
            ]
            self._send_json(200, {"events": events})
            return

        if path == "/api/vibes":
            if not conn:
                self._send_json(200, {"vibes": FALLBACK_VIBES[:100]})
                return
            with conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT id, author, mood, msg FROM vibes ORDER BY created_at DESC LIMIT 100")
                    rows = cur.fetchall()
            self._send_json(200, {"vibes": [{"id": r[0], "author": r[1], "mood": r[2], "text": r[3]} for r in rows]})
            return

        if path == "/api/chat":
            if not conn:
                self._send_json(200, {"chat": FALLBACK_CHAT[:100]})
                return
            with conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT id, author, msg FROM chat_messages ORDER BY created_at DESC LIMIT 100")
                    rows = list(reversed(cur.fetchall()))
            self._send_json(200, {"chat": [{"id": r[0], "author": r[1], "text": r[2]} for r in rows]})
            return

        self._send_json(404, {"error": "Not found"})

    def do_POST(self):
        ip = self.client_address[0] if self.client_address else "local"
        if rate_limited(ip):
            self._send_json(429, {"error": "Rate limit exceeded"})
            return

        path = urlparse(self.path).path
        length = int(self.headers.get("Content-Length", "0"))
        if length > 16384:
            self._send_json(413, {"error": "Payload too large"})
            return

        raw = self.rfile.read(length).decode("utf-8", errors="replace") if length > 0 else "{}"
        data = json.loads(raw or "{}")
        conn = get_conn()

        if path == "/api/events":
            ev = {
                "id": str(data.get("id") or os.urandom(6).hex())[:40],
                "title": str(data.get("title", "")).strip()[:140],
                "cat": str(data.get("cat", "Parties & Nightlife")).strip()[:60],
                "campus": str(data.get("campus", "University of Ghana")).strip()[:120],
                "venue": str(data.get("venue", "")).strip()[:120],
                "when": str(data.get("when", "")).strip()[:80],
                "entry": str(data.get("entry", "Free")).strip()[:40],
                "desc": str(data.get("desc", "")).strip()[:600],
                "fires": max(0, min(int(data.get("fires", 1) or 1), 100000)),
                "author": str(data.get("author", "@student")).strip()[:40],
            }
            if not ev["title"] or not ev["venue"] or not ev["when"]:
                self._send_json(400, {"error": "Missing required fields"})
                return
            if conn:
                with conn:
                    with conn.cursor() as cur:
                        cur.execute(
                            "INSERT INTO events (id, title, cat, campus, venue, when_txt, entry_txt, description, fires, author) "
                            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s) ON CONFLICT (id) DO NOTHING",
                            (ev["id"], ev["title"], ev["cat"], ev["campus"], ev["venue"], ev["when"], ev["entry"], ev["desc"], ev["fires"], ev["author"]),
                        )
            else:
                FALLBACK_EVENTS.insert(0, ev)
            self._send_json(201, {"event": ev})
            return

        if path == "/api/vibes":
            vibe = {
                "id": str(data.get("id") or os.urandom(6).hex())[:40],
                "author": str(data.get("author", "@student")).strip()[:40],
                "mood": str(data.get("mood", "🔥 Lit")).strip()[:30],
                "text": str(data.get("text", "")).strip()[:240],
            }
            if not vibe["text"]:
                self._send_json(400, {"error": "Missing vibe text"})
                return
            if conn:
                with conn:
                    with conn.cursor() as cur:
                        cur.execute(
                            "INSERT INTO vibes (id, author, mood, msg) VALUES (%s, %s, %s, %s) ON CONFLICT (id) DO NOTHING",
                            (vibe["id"], vibe["author"], vibe["mood"], vibe["text"]),
                        )
            else:
                FALLBACK_VIBES.insert(0, vibe)
            self._send_json(201, {"vibe": vibe})
            return

        if path == "/api/chat":
            msg = {
                "id": str(data.get("id") or os.urandom(6).hex())[:40],
                "author": str(data.get("author", "@student")).strip()[:40],
                "text": str(data.get("text", "")).strip()[:400],
            }
            if not msg["text"]:
                self._send_json(400, {"error": "Missing message text"})
                return
            if conn:
                with conn:
                    with conn.cursor() as cur:
                        cur.execute(
                            "INSERT INTO chat_messages (id, author, msg) VALUES (%s, %s, %s) ON CONFLICT (id) DO NOTHING",
                            (msg["id"], msg["author"], msg["text"]),
                        )
            else:
                FALLBACK_CHAT.append(msg)
            self._send_json(201, {"message": msg})
            return

        self._send_json(404, {"error": "Not found"})


if __name__ == "__main__":
    init_db()
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("0.0.0.0", port), Handler)
    print(f"Campus Vibe server running on http://0.0.0.0:{port}")
    server.serve_forever()
