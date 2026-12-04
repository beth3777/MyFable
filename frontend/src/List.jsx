import { useState } from "react";

function BookList(books, onDeleteBook, onUpdateBook){
    const[editingId, setEditingId] = useState(null);
    const[draftName, setDraftName] = useState("");
    const[draftAuthor, setDraftAuthor] = useState("");

    function startEdit(book){
        setEditingId(book.id);
        setDraftName(book.name);
        setDraftAuthor(book.author);

    }

}