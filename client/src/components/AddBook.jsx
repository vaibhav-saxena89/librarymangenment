import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import '../css/Login.css'

axios.defaults.withCredentials = true

const AddBook = () => {
  const [name, setName] = useState('')
  const [author, setAuthor] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [students, setStudents] = useState([])
  const [studentId, setStudentId] = useState('') // selected student
  const [error, setError] = useState('')

  const navigate = useNavigate()

  // Fetch students when component mounts
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await axios.get('http://localhost:3001/student/all')
        setStudents(res.data) // set students in state
      } catch (err) {
        console.error('Failed to load students', err)
        setError('Failed to load students')
      }
    }

    fetchStudents()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!name || !author || !imageUrl) {
      setError('Please fill all required fields')
      return
    }

    try {
      const res = await axios.post('http://localhost:3001/book/add', {
        name,
        author,
        imageUrl,
        studentId: studentId || null // optional
      })
      if (res.data.added) {
        navigate('/books')
      } else {
        setError(res.data.message || 'Failed to add book')
      }
    } catch (err) {
      console.error(err)
      setError('Server error while adding book')
    }
  }

  return (
    <div className="student-form-container">
      <form className="student-form" onSubmit={handleSubmit}>
        <h2>Add Book</h2>

        {error && <p className="error-msg">{error}</p>}

        <div className="form-group">
          <label>Book Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Author Name:</label>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Image URL:</label>
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Assign to Student:</label>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          >
            <option value="">-- Select Student (Optional) --</option>
            {students.map((s) => (
              <option key={s._id} value={s._id}>
                {s.username} ({s.roll})
              </option>
            ))}
          </select>
        </div>

        <button type="submit">Add Book</button>
      </form>
    </div>
  )
}

export default AddBook
