from flask import Flask, jsonify, request
from flask_cors import CORS

import os
import sqlite3
import re

DB_FILE = os.path.join(os.path.dirname(__file__), "books.db")

def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row

    return conn

def add_column_if_missing(conn, table, column, definition):
    columns = [row["name"] for row in conn.execute(f"PRAGMA table_info({table})").fetchall()]
    if column not in columns:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {definition}")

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
    add_column_if_missing(conn, "books", "cover_id", "INTEGER")
    add_column_if_missing(conn, "books", "year", "INTEGER")
    add_column_if_missing(conn, "books", "ol_key", "TEXT")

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
 
@app.route("/api/books", methods = ["POST"])
def add_books():
    data = request.get_json(silent= True) or {}
    name =str(data.get("name", "")).strip()
    author = str(data.get("author", "")).strip()
    status = str(data.get("status", "")).strip()
    cover_id = data.get("cover_id")
    year = data.get("year")
    ol_key = data.get ("ol_key");

    if cover_id is not None and not isinstance(cover_id, int):
        return jsonify({"error": "cover_id must be a number"}), 400
    if year is not None and not isinstance(year, int):
        return jsonify({"error": "year must be a number"}), 400
    if name == "":
        return jsonify({"error": "Name is required"}), 400
    if author == "":
        return jsonify({"error": "Author is required"}), 400
    if ol_key is not None  and not (isinstance(ol_key, str) and re.fullmatch(r"/works/OL\d+W",ol_key)):
        return jsonify({"error": "ol_key must look like /works/OL123w"}), 400

    conn = get_db()
    cursor = conn.execute(
        "INSERT INTO books (name, author, status, cover_id, year,ol_key) VALUES (?, ?, ?, ?, ?, ?)",
        (name, author, status, cover_id, year, ol_key)
    )
    conn.commit()

    new_book_id  = cursor.lastrowid
    conn.close()

    return jsonify({
    "id": new_book_id,
    "name": name,
    "author": author,
    "status": status,
    "cover_id": cover_id,
    "year": year, 
    "ol_key": ol_key
}), 201

@app.route("/api/books/<int:book_id>", methods=["PATCH"])
def update_book(book_id):

    data = request.get_json(silent=True) or {}
    fields = []
    values = []

    if "name" in data:
        name = str(data["name"]).strip()

        if name == "":
            return jsonify({"error": "Name cannot be empty"}), 400

        fields.append("name = ?")
        values.append(name)

    if "author" in data:
        author = str(data["author"]).strip()

        if author == "":
            return jsonify({"error": "Author cannot be empty"}), 400

        fields.append("author = ?")
        values.append(author)

    if "status" in data:
        fields.append("status = ?")
        values.append(data["status"])

    if not fields:
        return jsonify({"error": "No valid fields to update"}), 400

    conn = get_db()

    existing = conn.execute(
        "SELECT * FROM books WHERE id = ?",
        (book_id,)
    ).fetchone()

    if existing is None:
        conn.close()
        return jsonify({"error": "Book not found"}), 404

    values.append(book_id)

    query = f"UPDATE books SET {','.join(fields)} WHERE id = ?"

    conn.execute(query, values)
    conn.commit()

    updated = conn.execute(
        "SELECT * FROM books WHERE id = ?",
        (book_id,)
    ).fetchone()

    conn.close()

    return jsonify(dict(updated)), 200

@app.route("/api/books/<int:book_id>", methods= ["DELETE"])
def delete_books(book_id):
    conn = get_db();
    cursor = conn.execute("DELETE FROM books WHERE id = ?", (book_id,))
    conn.commit()
    deleted = cursor.rowcount
    conn.close()

    # check if anything was deleted
    if deleted == 0:
        return({"error": "Book not found"}), 404
    return "", 204


if __name__ == "__main__":
    app.run(debug=True)