import { useState, useEffect } from "react";
import Input from "./input";
import BookList from "./List";
import BookSearch from "./BookSearch";

const API = "http://127.0.0.1:5000/api/books";

function App() {
  const [books, setBooks] = useState([]);
  const [serverDown, setServerDown] = useState(false);

  useEffect(() => {
    async function loadBooks() {
      try {
        const response = await fetch(API);
        const data = await response.json();
        setBooks(data);
      } catch (err) {
        console.log("Couldn't reach server", err);
        setServerDown(true);
      }
    }
    loadBooks();
  }, []);

  async function addBook(newBook) {
    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBook)
      });
      if (!response.ok) throw new Error("add failed");
      const savedBook = await response.json();
      setBooks([...books, savedBook]);
    } catch (err) {
      console.log("Couldn't add book", err);
    }
  }

  async function deleteBook(id) {
    try {
      const response = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Delete failed");
      setBooks(books.filter((book) => book.id !== id));
    } catch (err) {
      console.log("Could not delete book", err);
    }
  }

  async function updateBook(id, changes) {
    try {
      const response = await fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes)
      });
      if (!response.ok) throw new Error("Update failed");
      const updated = await response.json();
      setBooks(books.map((book) => (book.id === id ? updated : book)));
      return true;
    } catch (err) {
      console.log("Couldn't update book", err);
      return false;
    }
  }

  return (
    <main className="app">
      <div className="lamp" aria-hidden="true"></div>

      <header>
        {/* the title is split into letters so each one can rise in separately */}
        <h1 className="wordmark" aria-label="MyFable">
          {"MyFable".split("").map((letter, index) => (
            <span
              key={index}
              className="letter"
              style={{ "--i": index }}
              aria-hidden="true"
            >
              {letter}
            </span>
          ))}
        </h1>
        <p className="tagline">track what you read</p>
      </header>

      {serverDown && (
        <p className="notice">
          Can't reach the server. Start Flask with python app.py, then refresh.
        </p>
      )}
      <BookSearch books={books} onPickBook={addBook} />
      <Input onAddBook={addBook} />
      <BookList
        books={books}
        onDeleteBook={deleteBook}
        onUpdateBook={updateBook}
      />
    </main>
  );
}

export default App;