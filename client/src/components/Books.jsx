import axios from 'axios'
import React, { useEffect, useState } from 'react'
import BookCard from './BookCard'
import '../css/Book.css'

const Books = () => {
  const [books, setBooks] = useState([])

  // Fetch all books
  const fetchBooks = async () => {
    try {
      const res = await axios.get('http://localhost:3001/book/books', { withCredentials: true })
      setBooks(res.data)
    } catch (err) {
      console.error('Error fetching books:', err)
    }
  }

  useEffect(() => {
    fetchBooks()
  }, [])

  // Delete book handler
  const handleDelete = async (bookId) => {
    try {
      await axios.delete(`http://localhost:3001/book/book/${bookId}`, { withCredentials: true })
      // Remove the deleted book from state
      setBooks(prev => prev.filter(book => book._id !== bookId))
    } catch (err) {
      console.error('Failed to delete book:', err)
    }
  }

  return (
    <div className='book-list'>
      {books.map(book => (
        <BookCard 
          key={book._id} 
          book={book} 
          onDelete={() => handleDelete(book._id)} 
        />
      ))}
    </div>
  )
}

export default Books
