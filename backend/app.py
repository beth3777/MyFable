from flask import Flask, jsonify
from flask_cors import CORS

import os
import sqlite3

DB_FILE = os.path.join(os.path.dirname(__file__), "books.db")

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row

    return conn

def init_db():
    conn = get_db()
    conn.execute("""
            CREATE TABLE IF NOT EXISTS books(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                author TEXT,
                status TEXT
                )
    """)

    conn.commit()
    conn.close()

def seed_db() :
    conn = get_db()
    count = conn.execute("SELECT COUNT(*) FROM books").fetchone()[0]

    if count == 0:
        conn.executemany(
            "INSERT INTO books(name, author, status) VALUES(?, ?, ?)",
            [("Divine Rivals", "Rebecca Ross", "Want to Read"),("The Silent Patient", "Alex Michaelides", "Read"), ("The Inheritance Games", "Jennifer Lynn Barnes", "Read")]
        )
        conn.commit()
    conn.close()

init_db()
seed_db()

app = Flask(__name__)
CORS(app)

@app.route("/api/books", methods=["GET"])
def get_books():
    conn = get_db()
    rows = conn.execute("SELECT * FROM books").fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])



if __name__ == "__main__":
    app.run(debug=True)