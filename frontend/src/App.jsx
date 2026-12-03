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
        setBooks(data);

      }catch(err){
        console.log("Couldn't reach server", err)
        setServerDown(true)
      }
    }
    loadBooks();
  }, []);

}

async function addBook(newBook){
  try{
    const response = await fetch(API, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body:JSON.stringify(newExpense)
    })
    if(!response.ok) throw new Error("add failed");
    const savedBook = await response.json()
    setBooks([...books, savedBook])
  }catch(err){
    console.log("Couldn't add book", err);
  }
}
return(
  <main className = "app">
    <header>
      <h1 className='wordmark'>MyFable</h1>
      <p className='tagline'>track what you read</p>
    </header>

    {serverDown && (
      <p>Can't reach server. Start Flask with python app.py and refresh</p>
    )}
  </main>
)

export default App
