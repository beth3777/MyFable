import { useState } from "react";
import { STATUSES } from "./statuses";

function Input({ onAddBook }) {
    const [nameValue, setNameValue] = useState("");
    const [authorValue, setAuthorValue] = useState("");
    const [statusValue, setStatusValue] = useState("to-read");

    const handleSubmit = (event) => {
        event.preventDefault();

        if (nameValue.trim() === "" || authorValue.trim() === "") return;

        onAddBook({ name: nameValue, author: authorValue, status: statusValue });

        setNameValue("");
        setAuthorValue("");
        setStatusValue("to-read");
    };

    return (
        <form className="book-form" onSubmit={handleSubmit}>
            <div className="field">
                <label htmlFor="book-name">Book name:</label>
                <input
                    id="book-name"
                    type="text"
                    placeholder="Alice in Wonderland"
                    value={nameValue}
                    onChange={(e) => setNameValue(e.target.value)}
                />
            </div>

            <div className="field">
                <label htmlFor="author-name">Author's name:</label>
                <input
                    id="author-name"
                    type="text"
                    placeholder="Lewis Carroll"
                    value={authorValue}
                    onChange={(e) => setAuthorValue(e.target.value)}
                />
            </div>

            <div className="field field-status">
                <label htmlFor="book-status">Status:</label>
                <select
                    id="book-status"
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

            <button className="btn" type="submit">Add book</button>
        </form>
    );
}

export default Input;