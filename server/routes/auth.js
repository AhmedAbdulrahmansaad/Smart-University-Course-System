import express from 'express'
import bcrypt from 'bcryptjs'
import { query } from '../models/database.js'

const router = express.Router()

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, role, studentId, department } = req.body
    
    const existingUser = await query('SELECT id FROM users WHERE email = $1', [email])
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'Email already registered' })
    }
    
    const hashedPassword = await bcrypt.hash(password, 10)
    
    const result = await query(
      `INSERT INTO users (email, password, name, role, student_id, department) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, email, name, role, student_id, department`,
      [email, hashedPassword, name, role || 'student', studentId, department]
    )
    
    const user = result.rows[0]
    req.session.userId = user.id
    
    res.status(201).json({ 
      message: 'Registration successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        studentId: user.student_id,
        department: user.department
      }
    })
  } catch (error) {
    console.error('Registration error:', error)
    res.status(500).json({ message: 'Registration failed' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const result = await query('SELECT * FROM users WHERE email = $1', [email])
    
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    
    const user = result.rows[0]
    const isValidPassword = await bcrypt.compare(password, user.password)
    
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    
    req.session.userId = user.id
    
    res.json({ 
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        studentId: user.student_id,
        department: user.department
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ message: 'Login failed' })
  }
})

router.get('/me', async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }
    
    const result = await query(
      'SELECT id, email, name, role, student_id, department FROM users WHERE id = $1',
      [req.session.userId]
    )
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' })
    }
    
    const user = result.rows[0]
    res.json({ 
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        studentId: user.student_id,
        department: user.department
      }
    })
  } catch (error) {
    console.error('Auth check error:', error)
    res.status(500).json({ message: 'Authentication check failed' })
  }
})

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Logout failed' })
    }
    res.clearCookie('connect.sid')
    res.json({ message: 'Logged out successfully' })
  })
})

export default router
