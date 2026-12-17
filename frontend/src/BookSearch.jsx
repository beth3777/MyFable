import { useState } from "react";
import "./BookSearch.css";
import {STATUSES} from "./statuses"


function BookSearch({books, onPickBook}) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [searched, setSearched] = useState(false);
    const [statusValue, setStatusValue] = useState("TBR");
    const [addError, setAddError] = useState("");

    // TODO 3: Turn a cover number into a picture address
    function coverUrl(coverId) {
        if (!coverId) return null;
        return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
    }

    // TODO 4: Turn a result into the text for its author line
    function authorText(book) {
        if (!book.author_name || book.author_name.length === 0) {
            return "Unknown author";
        }
        return book.author_name.join(", ");
    }
    function isOnShelf(book) {
        return books.some(
            (b) => b.name === book.title && b.author === authorText(book)
        );
    }

    async function pickBook(book) {
        const ok = await onPickBook({
            name: book.title,
            author: authorText(book),
            status: statusValue,
            cover_id: book.cover_i ?? null,
            year: book.first_publish_year ?? null,
            ol_key: book.key ?? null
        });
        setAddError(ok ? "" : `Couldn't add "${book.title}". Try again?`);
    }

    async function searchBooks(event) {
        event.preventDefault();
        if (query.trim() === "") return;

        setLoading(true);
        setError(false);

        try {
            // TODO 1: Build the Open Library search URL
            const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query.trim())}&limit=8&fields=key,title,author_name,first_publish_year,cover_i`;

            const response = await fetch(url);
            if (!response.ok) throw new Error("Search failed");
            const data = await response.json();
            console.log(data);

            // TODO 2: Save the list of results into state (fallback to empty array)
            setResults(data.docs || []);
        } catch (err) {
            console.log("Search error", err);
            setError(true);
        }

        setSearched(true);
        setLoading(false);
    }

    return (
        <section className="search">
            <h2 className="search-title">Find a book</h2>

            <form className="search-form" onSubmit={searchBooks}>
                <div className="field">
                    <label htmlFor="search-query">Title or author:</label>
                    <input
                        id="search-query"
                        type="text"
                        placeholder="Pride and Prejudice"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
                <div className="field field-status">
                    <label htmlFor="search-status">Add as:</label>
                    <select
                        id="search-status"
                        value={statusValue}
                        onChange={(e) => setStatusValue(e.target.value)}
                    >
                        {STATUSES.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                </div>
                <button className="btn" type="submit">Search</button>
            </form>

            {loading && <p className="muted-note">Searching...</p>}
            {error && <p className="muted-note">Couldn't search right now. Try again?</p>}
            {!loading && !error && searched && results.length === 0 && (
                <p className="muted-note">No books found. Try different words.</p>
            )}
            {addError && <p className="muted-note">{addError}</p>}

            <ul className="search-results">
                {results.map((book, index) => (
                    <li key={book.key || index} className="result">
                        {coverUrl(book.cover_i) ? (
                            <img className="result-cover" src={coverUrl(book.cover_i)} alt="" />
                        ) : (
                            <div className="result-cover result-cover-empty" aria-hidden="true">
                                {book.title ? book.title[0] : "?"}
                            </div>
                        )}

                        <div className="result-info">
                            <span className="result-title">{book.title}</span>
                            <span className="result-author">{authorText(book)}</span>
                            {book.first_publish_year && (
                                <span className="result-year">First published {book.first_publish_year}</span>
                            )}
                        </div>

                        {/* Phase 4 will turn this into a real "add to my shelf" action */}
                        <button
                            className="delete"
                            type="button"
                            disabled={isOnShelf(book)}
                            onClick={() => pickBook(book)}
                        >
                            {isOnShelf(book) ? "On your shelf" : "Add"}
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default BookSearch;