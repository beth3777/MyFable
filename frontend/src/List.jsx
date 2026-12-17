import { useState, useRef, useEffect } from "react";
import { STATUSES, statusLabel } from "./statuses";
import { coverUrl } from "./openLibrary";

// the order the shelf names appear in
const SHELF_ORDER = ["reading", "TBR", "finished"];

function BookList({ books, onDeleteBook, onUpdateBook, onAddClick }) {
    const [tab, setTab] = useState(null);
    const [selectedId, setSelectedId] = useState(null);
    const [editing, setEditing] = useState(false);
    const [draftName, setDraftName] = useState("");
    const [draftAuthor, setDraftAuthor] = useState("");
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [details, setDetails] = useState({});
    const [moveNote, setMoveNote] = useState(null);
    const noteTimer = useRef(null);
    const sheetRef = useRef(null);

    // any status we don't recognise counts as "TBR", so a book never disappears
    function statusOf(book) {
        const known = STATUSES.some((status) => status.value === book.status);
        return known ? book.status : "TBR";
    }

    function countFor(status) {
        return books.filter((book) => statusOf(book) === status).length;
    }

    // Until you click a shelf yourself, show the first one that has books in it.
    const activeShelf =
        tab || SHELF_ORDER.find((status) => countFor(status) > 0) || "reading";
    const shelfBooks = books.filter((book) => statusOf(book) === activeShelf);
    const selected = books.find((book) => book.id === selectedId) || null;
    const selectedDetails = selected ? details[selected.id] : null;

    // The whole page takes the colour of the open shelf. The colours live in
    // index.css and are chosen by this data-shelf attribute.
    useEffect(() => {
        document.documentElement.dataset.shelf = activeShelf;
    }, [activeShelf]);

    // Open or close the side sheet to match which book is selected.
    useEffect(() => {
        const sheet = sheetRef.current;
        if (!sheet) return;
        if (selected && !sheet.open) sheet.showModal();
        if (!selected && sheet.open) sheet.close();
    }, [selected]);

    function closeSheet() {
        setSelectedId(null);
        setEditing(false);
        setConfirmDelete(false);
    }

    // a click on the dimmed area lands on the <dialog> itself, so it closes
    function handleSheetClick(event) {
        if (event.target === sheetRef.current) sheetRef.current.close();
    }

    function openBook(book) {
        setSelectedId(book.id);
        setEditing(false);
        setConfirmDelete(false);
        loadDetails(book);
    }

    // ---- editing ----
    function startEdit(book) {
        setEditing(true);
        setDraftName(book.name);
        setDraftAuthor(book.author);
    }

    async function saveEdit(book) {
        if (draftName.trim() === "" || draftAuthor.trim() === "") return;

        const ok = await onUpdateBook(book.id, {
            name: draftName,
            author: draftAuthor
        });
        if (ok) setEditing(false);
    }

    function handleEditKeyDown(event, book) {
        if (event.key === "Enter") saveEdit(book);
    }

    // ---- moving a book to another shelf ----
    async function changeStatus(book, newStatus) {
        if (statusOf(book) === newStatus) return;

        const ok = await onUpdateBook(book.id, { status: newStatus });
        if (ok) {
            // the book leaves this shelf, so say where it went
            clearTimeout(noteTimer.current);
            setMoveNote({ name: book.name, status: newStatus });
            noteTimer.current = setTimeout(() => setMoveNote(null), 6000);
        }
    }

    function viewMovedShelf() {
        setTab(moveNote.status);
        setMoveNote(null);
    }

    // ---- descriptions (loaded when a book's sheet opens) ----
    function setDetailFor(id, value) {
        setDetails((current) => ({ ...current, [id]: value }));
    }

    function descriptionText(data) {
        const desc = data?.description;

        if (!desc) return "";
        if (typeof desc === "string") return desc;
        if (typeof desc === "object" && typeof desc.value === "string") return desc.value;

        return "";
    }

    async function loadDetails(book) {
        if (!book.ol_key) return;

        // already loaded, or loading right now? Don't ask again.
        const existing = details[book.id];
        if (existing && (existing.state === "done" || existing.state === "loading")) return;

        setDetailFor(book.id, { state: "loading", text: "" });

        try {
            const response = await fetch(`https://openlibrary.org${book.ol_key}.json`);
            if (!response.ok) throw new Error("fetch description failed");
            const data = await response.json();

            setDetailFor(book.id, {
                state: "done",
                text: descriptionText(data)
            });
        } catch (err) {
            setDetailFor(book.id, { state: "error", text: "" });
        }
    }

    // ---- pieces of the page ----
    function coverContent(book) {
        const src = coverUrl(book.cover_id);
        if (src) return <img src={src} alt="" />;
        return (
            <span className="tile-letter" aria-hidden="true">
                {book.name ? book.name[0] : "?"}
            </span>
        );
    }

    function renderTile(book, index) {
        return (
            <li key={book.id} style={{ "--i": index }}>
                <button type="button" className="tile" onClick={() => openBook(book)}>
                    <span className="tile-cover">{coverContent(book)}</span>
                    <span className="tile-title">{book.name}</span>
                    <span className="tile-author">{book.author}</span>
                </button>
            </li>
        );
    }

    return (
        <section className="shelves">
            <div className="shelf-bar">
                <div className="tabs" role="group" aria-label="Shelves">
                    {SHELF_ORDER.map((status) => (
                        <button
                            key={status}
                            type="button"
                            className="tab"
                            aria-pressed={activeShelf === status}
                            onClick={() => setTab(status)}
                        >
                            {statusLabel(status)}
                            <span className="tab-count">{countFor(status)}</span>
                        </button>
                    ))}
                </div>

                <button type="button" className="btn add-btn" aria-label="Add book" onClick={onAddClick}>
                    <span aria-hidden="true">+</span>
                    <span className="add-btn-label">Add book</span>
                </button>
            </div>

            {moveNote && (
                <div className="move-note" role="status">
                    <span>Moved “{moveNote.name}” to {statusLabel(moveNote.status)}.</span>
                    <button type="button" className="delete" onClick={viewMovedShelf}>
                        View {statusLabel(moveNote.status)}
                    </button>
                </div>
            )}

            {books.length === 0 && (
                <p className="empty">Nothing on the shelf yet. Use Add book to start.</p>
            )}
            {books.length > 0 && shelfBooks.length === 0 && (
                <p className="empty">Nothing in {statusLabel(activeShelf)} yet.</p>
            )}

            {/* the key makes the grid start fresh when you switch shelves, so the covers rise in again */}
            <ul className="book-grid" key={activeShelf}>
                {shelfBooks.map(renderTile)}
            </ul>

            {/* the side sheet that opens when you click a book */}
            <dialog
                ref={sheetRef}
                className="sheet"
                onClick={handleSheetClick}
                onClose={closeSheet}
            >
                {selected && (
                    <div className="sheet-body">
                        <div className="sheet-head sheet-head-end">
                            <button type="button" className="delete" onClick={() => sheetRef.current.close()}>
                                Close
                            </button>
                        </div>

                        <div className="sheet-book">
                            <div className="sheet-cover">{coverContent(selected)}</div>
                            <div className="sheet-meta">
                                {editing ? (
                                    <>
                                        <input
                                            className="edit-input"
                                            type="text"
                                            aria-label="Book name"
                                            value={draftName}
                                            onChange={(e) => setDraftName(e.target.value)}
                                            onKeyDown={(e) => handleEditKeyDown(e, selected)}
                                        />
                                        <input
                                            className="edit-input"
                                            type="text"
                                            aria-label="Author's name"
                                            value={draftAuthor}
                                            onChange={(e) => setDraftAuthor(e.target.value)}
                                            onKeyDown={(e) => handleEditKeyDown(e, selected)}
                                        />
                                    </>
                                ) : (
                                    <>
                                        <h2 className="sheet-title">{selected.name}</h2>
                                        <p className="sheet-author">{selected.author}</p>
                                        {selected.year && (
                                            <p className="sheet-year">First published {selected.year}</p>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="segmented" role="group" aria-label="Shelf">
                            {STATUSES.map((status) => (
                                <button
                                    key={status.value}
                                    type="button"
                                    className={`seg seg-${status.value}`}
                                    aria-pressed={statusOf(selected) === status.value}
                                    onClick={() => changeStatus(selected, status.value)}
                                >
                                    {status.label}
                                </button>
                            ))}
                        </div>

                        <div className="sheet-desc">
                            {!selected.ol_key && (
                                <p className="muted">No description for books added by hand.</p>
                            )}
                            {selected.ol_key && (!selectedDetails || selectedDetails.state === "loading") && (
                                <p className="muted">Loading description...</p>
                            )}
                            {selectedDetails?.state === "error" && (
                                <p className="muted">Couldn't load the description. Close this and try again?</p>
                            )}
                            {selectedDetails?.state === "done" && (
                                selectedDetails.text
                                    ? <p className="book-description">{selectedDetails.text}</p>
                                    : <p className="muted">No description available for this book.</p>
                            )}
                        </div>

                        <div className="sheet-actions">
                            {editing ? (
                                <>
                                    <button type="button" className="btn" onClick={() => saveEdit(selected)}>Save</button>
                                    <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                                </>
                            ) : confirmDelete ? (
                                <>
                                    <span>Delete this book?</span>
                                    <button type="button" className="btn" onClick={() => onDeleteBook(selected.id)}>Yes, delete</button>
                                    <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>Keep it</button>
                                </>
                            ) : (
                                <>
                                    <button type="button" className="btn btn-ghost" onClick={() => startEdit(selected)}>Edit</button>
                                    <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(true)}>Delete</button>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </dialog>
        </section>
    );
}

export default BookList;