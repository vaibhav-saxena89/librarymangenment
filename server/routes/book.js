import express from 'express'
import { Book } from '../models/Book.js'
import { Student } from '../models/Student.js'
import { verifyAdmin, verifyUser } from './auth.js'
import mongoose from 'mongoose'

const router = express.Router()

/* ================= ADD BOOK ================= */
router.post('/add', verifyAdmin, async (req, res) => {
  try {
    const { name, author, imageUrl, studentId } = req.body

    // Basic validation
    if (!name || !author || !imageUrl) {
      return res.status(400).json({ message: 'Name, author, and imageUrl are required' })
    }

    // Validate studentId if provided
    let assignedStudent = null
    if (studentId) {
      if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return res.status(400).json({ message: 'Invalid studentId' })
      }
      assignedStudent = await Student.findById(studentId)
      if (!assignedStudent) {
        return res.status(404).json({ message: 'Student not found' })
      }
    }

    const newBook = new Book({
      name,
      author,
      imageUrl,
      studentId: assignedStudent ? assignedStudent._id : null
    })

    await newBook.save()

    const response = {
      ...newBook.toObject(),
      assignedStudent: assignedStudent ? assignedStudent.username : 'Unassigned'
    }

    res.status(201).json({ message: 'Book added successfully', book: response })
  } catch (err) {
    console.error('Error adding book:', err)
    res.status(500).json({ message: 'Error adding book', error: err.message })
  }
})

/* ================= GET ALL BOOKS ================= */
router.get('/books', verifyUser, async (req, res) => {
  try {
    let books

    if (req.user.role === 'admin') {
      // Admin sees all books
      books = await Book.find().populate('studentId', 'username roll').lean()
    } else {
      // Student sees only their books
      const student = await Student.findOne({ username: req.user.username })
      books = await Book.find({ studentId: student._id })
        .populate('studentId', 'username roll')
        .lean()
    }

    const formattedBooks = books.map(b => ({
      ...b,
      assignedStudent: b.studentId ? b.studentId.username : 'Unassigned'
    }))

    res.json(formattedBooks)
  } catch (err) {
    console.error('Error fetching books:', err)
    res.status(500).json({ message: 'Error fetching books', error: err.message })
  }
})

/* ================= GET SINGLE BOOK ================= */
router.get('/book/:id', verifyUser, async (req, res) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: 'Invalid book ID' })

    const book = await Book.findById(id).populate('studentId', 'username roll').lean()
    if (!book) return res.status(404).json({ message: 'Book not found' })

    if (req.user.role === 'student' && book.studentId?.username !== req.user.username) {
      return res.status(403).json({ message: 'Access denied' })
    }

    book.assignedStudent = book.studentId ? book.studentId.username : 'Unassigned'
    res.json(book)
  } catch (err) {
    console.error('Error fetching book:', err)
    res.status(500).json({ message: 'Error fetching book', error: err.message })
  }
})

/* ================= UPDATE BOOK ================= */
router.put('/book/:id', verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params
    const { name, author, imageUrl, studentId } = req.body

    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: 'Invalid book ID' })

    let assignedStudent = null
    if (studentId) {
      if (!mongoose.Types.ObjectId.isValid(studentId))
        return res.status(400).json({ message: 'Invalid studentId' })

      assignedStudent = await Student.findById(studentId)
      if (!assignedStudent) return res.status(404).json({ message: 'Student not found' })
    }

    const updatedBook = await Book.findByIdAndUpdate(
      id,
      { name, author, imageUrl, studentId: assignedStudent ? assignedStudent._id : null },
      { new: true }
    )
      .populate('studentId', 'username roll')
      .lean()

    if (!updatedBook) return res.status(404).json({ message: 'Book not found' })

    updatedBook.assignedStudent = assignedStudent ? assignedStudent.username : 'Unassigned'

    res.json({ message: 'Book updated successfully', book: updatedBook })
  } catch (err) {
    console.error('Error updating book:', err)
    res.status(500).json({ message: 'Error updating book', error: err.message })
  }
})

/* ================= DELETE BOOK ================= */
router.delete('/book/:id', verifyAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id))
      return res.status(400).json({ message: 'Invalid book ID' })

    const deletedBook = await Book.findByIdAndDelete(req.params.id)
    if (!deletedBook) return res.status(404).json({ message: 'Book not found' })

    res.json({ message: 'Book deleted successfully', book: deletedBook })
  } catch (err) {
    console.error('Error deleting book:', err)
    res.status(500).json({ message: 'Error deleting book', error: err.message })
  }
})

export { router as bookRouter }
