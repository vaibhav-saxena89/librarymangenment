import express from 'express'
import { Student } from '../models/Student.js'
import { Admin } from '../models/Admin.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

const router = express.Router()

/* ================= LOGIN ================= */
router.post('/login', async (req, res) => {
  try {
    const { username, password, role } = req.body

    if (!username || !password || !role) {
      return res.status(400).json({ message: 'Missing fields' })
    }

    let user
    let secret

    if (role === 'admin') {
      user = await Admin.findOne({ username })
      secret = process.env.ADMIN_KEY
    } else if (role === 'student') {
      user = await Student.findOne({ username })
      secret = process.env.STUDENT_KEY
    } else {
      return res.status(400).json({ message: 'Invalid role' })
    }

    if (!user) {
      return res.status(404).json({ message: `${role} not registered` })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Wrong password' })
    }

    if (!secret) {
      console.error('JWT secret missing')
      return res.status(500).json({ message: 'JWT secret missing' })
    }

    const token = jwt.sign(
      { id: user._id, username: user.username, role },
      secret,
      { expiresIn: '1d' }
    )

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // true in production
      maxAge: 24 * 60 * 60 * 1000
    })

    res.json({ login: true, role })

  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

/* ================= VERIFY ADMIN ================= */
const verifyAdmin = (req, res, next) => {
  const token = req.cookies.token
  if (!token) return res.status(401).json({ message: 'Unauthorized' })

  jwt.verify(token, process.env.ADMIN_KEY, (err, decoded) => {
    if (err || decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access denied' })
    }
    req.user = decoded
    next()
  })
}

/* ================= VERIFY USER ================= */
const verifyUser = (req, res, next) => {
  const token = req.cookies.token
  if (!token) return res.status(401).json({ message: 'Unauthorized' })

  // Try admin token
  jwt.verify(token, process.env.ADMIN_KEY, (err, decoded) => {
    if (!err && decoded.role === 'admin') {
      req.user = decoded
      return next()
    }

    // Try student token
    jwt.verify(token, process.env.STUDENT_KEY, (err2, decoded2) => {
      if (err2 || decoded2.role !== 'student') {
        return res.status(403).json({ message: 'Invalid token' })
      }
      req.user = decoded2
      next()
    })
  })
}

/* ================= VERIFY ROUTE ================= */
router.get('/verify', verifyUser, (req, res) => {
  res.json({ login: true, role: req.user.role })
})

/* ================= LOGOUT ================= */
router.get('/logout', (req, res) => {
  res.clearCookie('token')
  res.json({ logout: true })
})

export { router as AdminRouter, verifyAdmin, verifyUser }
