import { useState } from "react";
import { STATUSES } from "./statuses";
import { coverUrl } from "./openLibrary";

// the order the shelves appear on the page
const SHELF_ORDER = ["reading", "TBR", "finished"];

function BookList({ books, onDeleteBook, onUpdateBook }) {
    const [editingId, setEditingId] = useState(null);
    const [draftName, setDraftName] = useState("");
    const [draftAuthor, setDraftAuthor] = useState("");
    const [movedId, setMovedId] = useState(null);

    // books saved before statuses existed count as "to-read"
    function statusOf(book) {
        return book.status || "TBR";
    }

    function labelFor(value) {
        const match = STATUSES.find((status) => status.value === value);
        return match ? match.label : value;
    }

    function startEdit(book) {
        setEditingId(book.id);
        setDraftName(book.name);
        setDraftAuthor(book.author);
    }

    function cancelEdit() {
        setEditingId(null);
    }

    function renderCover(book) {
        const url = book.cover_id ? coverUrl(book.cover_id) : null;

        if (url){
            return <img className = "book-cover" src={url} alt="" />
        }

        return (
            <div className="book-cover book-cover-empty">
                {book.name ? book.name[0].toUpperCase() : "?"}
            </div>
        );
    // if the book has a cover_id:
    //   return an <img> with className="book-cover",
    //   src from coverUrl(book.cover_id), and alt=""
    // otherwise:
    //   return a <div> with className="book-cover book-cover-empty",
    //   aria-hidden="true", showing the first letter of book.name
    }

    async function saveEdit(id) {
        if (draftName.trim() === "" || draftAuthor.trim() === "") return;

        const ok = await onUpdateBook(id, {
            name: draftName,
            author: draftAuthor
        });
        if (ok) setEditingId(null);
    }

    async function changeStatus(id, newStatus) {
        const ok = await onUpdateBook(id, { status: newStatus });
        if (ok) {
            // remember which book just moved, so it can settle into its new shelf
            setMovedId(id);
            setTimeout(() => setMovedId(null), 700);
        }
    }

    function handleEditKeyDown(event, id) {
        if (event.key === "Enter") saveEdit(id);
        if (event.key === "Escape") cancelEdit();
    }

    function renderBook(book) {
        if (editingId === book.id) {
            return (
                <li key={book.id} className={`book status-${statusOf(book)}`}>
                    {renderCover(book)}
                    <div className="book-info">
                        <input
                            className="edit-input"
                            type="text"
                            aria-label="Book name"
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            onKeyDown={(e) => handleEditKeyDown(e, book.id)}
                        />
                        <input
                            className="edit-input"
                            type="text"
                            aria-label="Author's name"
                            value={draftAuthor}
                            onChange={(e) => setDraftAuthor(e.target.value)}
                            onKeyDown={(e) => handleEditKeyDown(e, book.id)}
                        />
                    </div>
                    <div className="book-actions">
                        <button className="delete" onClick={() => saveEdit(book.id)}>Save</button>
                        <button className="delete" onClick={cancelEdit}>Cancel</button>
                    </div>
                </li>
            );
        }

        return (
            <li
                key={book.id}
                className={`book status-${statusOf(book)}${movedId === book.id ? " just-moved" : ""}`}
            >
                {renderCover(book)}
                <div className="book-info">
                    <span className="book-name">{book.name}</span>
                    <span className="book-author">{book.author}</span>
                    {book.year && <span className="book-year">First published {book.year}</span>}
                </div>
                <div className="book-actions">
                    <select
                        className="status-select"
                        aria-label={`Status for ${book.name}`}
                        value={statusOf(book)}
                        onChange={(e) => changeStatus(book.id, e.target.value)}
                    >
                        {STATUSES.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                    <button className="delete" onClick={() => startEdit(book)}>Edit</button>
                    <button
                        className="delete"
                        aria-label={`Delete ${book.name}`}
                        onClick={() => onDeleteBook(book.id)}
                    >
                        Delete
                    </button>
                </div>
            </li>
        );
    }

    return (
        <section>
            {books.length === 0 && (
                <p className="empty">Nothing on the shelf yet. Add your first book above.</p>
            )}

            {SHELF_ORDER.map((status) => {
                const shelfBooks = books.filter((book) => statusOf(book) === status);
                if (shelfBooks.length === 0) return null;

                return (
                    <div key={status} className="shelf">
                        <h2 className="shelf-title">
                            {labelFor(status)}
                            <span className="shelf-count">{shelfBooks.length}</span>
                        </h2>
                        <ul className="book-list">
                            {shelfBooks.map(renderBook)}
                        </ul>
                    </div>
                );
            })}
        </section>
    );
}

export default BookList;