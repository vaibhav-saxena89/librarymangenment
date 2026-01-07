import dotenv from 'dotenv'
dotenv.config() // load env first

import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import './db.js'

import { studentRouter } from './routes/student.js'
import { AdminRouter } from './routes/auth.js'
import { bookRouter } from './routes/book.js'
import { Book } from './models/Book.js'
import { Student } from './models/Student.js'
import { Admin } from './models/Admin.js'

const app = express()

// Middleware
app.use(express.json())
app.use(cors({
    origin: 'http://localhost:5173', // frontend URL
    credentials: true
}))
app.use(cookieParser())

// Routes
app.use('/auth', AdminRouter)
app.use('/student', studentRouter)
app.use('/book', bookRouter)

// Dashboard stats
app.get('/dashboard', async (req, res) => {
    try {
        const studentCount = await Student.countDocuments()
        const adminCount = await Admin.countDocuments()
        const bookCount = await Book.countDocuments()
        return res.json({ ok: true, student: studentCount, book: bookCount, admin: adminCount })
    } catch (err) {
        console.error('Dashboard error:', err)
        return res.status(500).json({ ok: false, error: err.message })
    }
})

// Start server
const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})
