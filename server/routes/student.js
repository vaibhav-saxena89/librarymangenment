import express from 'express'
import { Student } from '../models/Student.js'
import bcrypt from 'bcrypt'
import { verifyAdmin } from './auth.js'

const router = express.Router()

/* ================= ADMIN: Register Student ================= */
router.post('/register', verifyAdmin, async (req, res) => {
  try {
    const { username, password, roll, grade } = req.body
    const studentExists = await Student.findOne({ username })
    if (studentExists)
      return res.status(400).json({ message: 'Student already registered' })

    const hashedPassword = await bcrypt.hash(password, 10)
    const newStudent = new Student({ username, password: hashedPassword, roll, grade })
    await newStudent.save()
    res.json({ registered: true, student: { _id: newStudent._id, username, roll, grade } })
  } catch (err) {
    console.error('Student Registration Error:', err)
    res.status(500).json({ message: 'Error registering student' })
  }
})

/* ================= SELF-REGISTER STUDENT ================= */
router.post('/self-register', async (req, res) => {
  try {
    const { username, password, roll, grade } = req.body
    const studentExists = await Student.findOne({ username })
    if (studentExists)
      return res.status(400).json({ message: 'Student already registered' })

    const hashedPassword = await bcrypt.hash(password, 10)
    const newStudent = new Student({ username, password: hashedPassword, roll, grade })
    await newStudent.save()
    res.json({ registered: true, student: { _id: newStudent._id, username, roll, grade } })
  } catch (err) {
    console.error('Self Registration Error:', err)
    res.status(500).json({ message: 'Error registering student' })
  }
})

/* ================= GET ALL STUDENTS (for assigning books) ================= */
router.get('/all', verifyAdmin, async (req, res) => {
  try {
    const students = await Student.find({}, '_id username roll')
    res.json(students)
  } catch (err) {
    console.error('Failed to fetch students', err)
    res.status(500).json({ message: 'Failed to fetch students' })
  }
})

export { router as studentRouter }
