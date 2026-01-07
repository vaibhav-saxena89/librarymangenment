import React from 'react'
import { Link } from 'react-router-dom'

const BookCard = ({ book, onDelete }) => {
  return (
    <div className='book-card'>
      <img src={book.imageUrl} alt={book.name} className='book-image'/>
      <div className="book-details">
        <h3>{book.name}</h3>
        <p>{book.author}</p>
        <p>Assigned to: {book.assignedStudent || 'Unassigned'}</p>
      </div>
      <div className="book-actions">
        <button>
          <Link to={`/book/${book._id}`} className='btn-link'>Edit</Link>
        </button>
        <button onClick={onDelete}>Delete</button>
      </div>
    </div>
  )
}

export default BookCard
