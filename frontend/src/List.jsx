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
    const [openId, setOpenId] = useState(null);
    const [details, setDetails] = useState({});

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
    }
    function setDetailFor(id, value) {
        setDetails((current) => ({ ...current, [id]: value }));
    }

    // TODO 3 (you): data is the whole response from the work's page.
    // Return the description as plain text.
    // - If it is a string, return it.
    // - If it is an object, the text is inside it. Use what you found in Step 1.
    // - If it is missing, return "".
    function descriptionText(data) {
        const desc = data?.description;

        if(!desc) return "";
        if (typeof desc === "string") return desc;
        if (typeof desc === "object" && typeof desc.value === "string") return desc.value;

        return "";
    }

    async function toggleDetails(book) {
        if (openId === book.id) {
            setOpenId(null);
            return;
        }
        setOpenId(book.id);

        // already loaded once? Don't ask again.
        if (details[book.id] && details[book.id].state === "done") return;

        setDetailFor(book.id, { state: "loading", text: "" });

        try {
            // TODO 1 (you): fetch the work's page, using book.ol_key.
            if(!book.ol_key) throw new Error ("Missing ol_key");

            const response = await fetch (`https://openlibrary.org${book.ol_key}.json`);
            if (!response.ok ) throw new Error ("fetch description failed");

            // Remember to check response.ok, like your other fetches.
            // Then turn the response into data with .json().
            const data = await response.json();

            // TODO 2 (you): save the result with setDetailFor.
            setDetailFor(book.id, {
                state: "done",
                text: descriptionText(data)
            });
            // state should be "done", and text comes from descriptionText(data).
        } catch (err) {
            setDetailFor(book.id, { state: "error", text: "" });
        }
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
                    {book.ol_key && (
                        <button
                            className="delete"
                            aria-expanded={openId === book.id}
                            onClick={() => toggleDetails(book)}
                        >
                            {openId === book.id ? "Hide" : "Details"}
                        </button>
                    )}
                    <button
                        className="delete"
                        aria-label={`Delete ${book.name}`}
                        onClick={() => onDeleteBook(book.id)}
                    >
                        Delete
                    </button>
                </div>
                {openId === book.id && (
                    <div className="book-details">
                        {(!details[book.id] || details[book.id].state === "loading") && <p>Loading...</p>}
                        {details[book.id]?.state === "error" && (
                            <p>Couldn't load the description. Close this and try again?</p>
                        )}
                        {details[book.id]?.state === "done" && (
                            details[book.id].text
                                ? <p className="book-description">{details[book.id].text}</p>
                                : <p>No description available for this book.</p>
                        )}
                    </div>
                )}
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