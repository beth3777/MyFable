import { useState, useEffect, useRef } from "react";
import Input from "./input";
import BookList from "./List";
import BookSearch from "./BookSearch";
import { statusLabel } from "./statuses";

const API = "http://127.0.0.1:5000/api/books";

function App() {
  const [books, setBooks] = useState([]);
  const [serverDown, setServerDown] = useState(false);
  const [addedNote, setAddedNote] = useState("");
  const addSheet = useRef(null);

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
      setAddedNote(`Added “${savedBook.name}” to ${statusLabel(savedBook.status)}.`);
      return true;
    } catch (err) {
      console.log("Couldn't add book", err);
      return false;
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

  // ---- the "Add a book" side sheet (a native <dialog>) ----
  function openAdd() {
    addSheet.current.showModal();
    const searchBox = document.getElementById("search-query");
    if (searchBox) searchBox.focus();
  }

  function closeAdd() {
    addSheet.current.close();
  }

  // a click on the dimmed area lands on the <dialog> itself, so it closes
  function handleSheetClick(event) {
    if (event.target === addSheet.current) closeAdd();
  }

  return (
    <main className="app">
      <header className="masthead">
        <h1 className="wordmark">MyFable</h1>
        <p className="tagline">track what you read</p>
      </header>

      {serverDown && (
        <p className="notice">
          Can't reach the server. Start Flask with python app.py, then refresh.
        </p>
      )}

      <BookList
        books={books}
        onDeleteBook={deleteBook}
        onUpdateBook={updateBook}
        onAddClick={openAdd}
      />

      <dialog
        ref={addSheet}
        className="sheet"
        onClick={handleSheetClick}
        onClose={() => setAddedNote("")}
      >
        <div className="sheet-body">
          <div className="sheet-head">
            <h2 className="sheet-heading">Add a book</h2>
            <button type="button" className="delete" onClick={closeAdd}>Close</button>
          </div>

          {addedNote && <p className="added-note" role="status">{addedNote}</p>}

          <BookSearch books={books} onPickBook={addBook} />

          <h2 className="sheet-sub">Or add one by hand</h2>
          <Input onAddBook={addBook} />
        </div>
      </dialog>
    </main>
  );
}

export default App;