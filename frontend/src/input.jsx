import { useState } from "react";

function input({onAddBook}){
    const [nameValue, setNameValue] = useState("");
    const [authorValue, setAuthorValue] = useState("");

    const handleSubmit = (event) => {
        event.preventdefault();

        if (nameValue.trim() === ""  || authorValue === "") return;

        onAddBook({name: nameValue, author:authorValue});

        setNameValue("");
        setAuthorValue("");

    };

    return(
        <form className="book-form" onSubmit={handleSubmit}>
            <div className="field grow">
                <label htmlFor="book-name">Book name:</label>
                <input
                    id="book-name"
                    type="text"    
                    placeholder="Alice in Wonderland"
                    value={nameValue}
                    onChange={(e) => setNameValue(e.target.value)}

                />
            </div>

            <div>
                <label htmlFor="author-name">Author's name:</label>
                <input
                    id = "author-name"
                    type = "text"
                    placeholder="Lewis Carroll"
                    value={authorValue}
                    onChange={(e) => setAuthorValue(e.target.value)}

                />
            </div>
            <button className="btn" type="submit"></button>
        </form>
    )
}