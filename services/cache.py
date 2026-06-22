import sqlite3
import json
import time
import os

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "cache.db")

def get_conn():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.execute("CREATE TABLE IF NOT EXISTS cache (key TEXT PRIMARY KEY, value TEXT, expires_at REAL)")
    conn.commit()
    return conn

def get(key):
    conn = get_conn()
    row = conn.execute("SELECT value, expires_at FROM cache WHERE key = ?", (key,)).fetchone()
    conn.close()
    if row and row[1] > time.time():
        return json.loads(row[0])
    return None

def set(key, value, ttl_seconds=900):
    conn = get_conn()
    conn.execute(
        "INSERT OR REPLACE INTO cache (key, value, expires_at) VALUES (?, ?, ?)",
        (key, json.dumps(value), time.time() + ttl_seconds)
    )
    conn.commit()
    conn.close()
