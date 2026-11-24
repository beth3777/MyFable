import { useState, useEffect } from 'react'
const API = "http://127.0.0.1:5000/api/books";

function App() {
  const[books, setBooks] = useState([]);
  const[serverDown, setServerDown] = useState(false);

  useEffect(() => {
    async function  loadBooks(){
      try{
        const response = await fetch(API);
        const data = await response.json();
        setBooks(data)

      }catch(err){
        console.log("Couldn't reach server", err)
        setServerDown(true)
      }
    }
    loadBooks();
  }, []);

}

export default App
