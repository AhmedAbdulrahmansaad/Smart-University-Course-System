import express from 'express'
import { query } from '../models/database.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId
    const userResult = await query('SELECT role FROM users WHERE id = $1', [userId])
    const userRole = userResult.rows[0]?.role

    let courses
    if (userRole === 'instructor') {
      courses = await query(`
        SELECT c.*, u.name as instructor_name,
          (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as student_count
        FROM courses c
        LEFT JOIN users u ON c.instructor_id = u.id
        WHERE c.instructor_id = $1
        ORDER BY c.created_at DESC
      `, [userId])
    } else {
      courses = await query(`
        SELECT c.*, u.name as instructor_name, e.grade, e.status as enrollment_status
        FROM courses c
        LEFT JOIN users u ON c.instructor_id = u.id
        LEFT JOIN enrollments e ON c.id = e.course_id AND e.student_id = $1
        ORDER BY c.created_at DESC
      `, [userId])
    }

    res.json({ courses: courses.rows })
  } catch (error) {
    console.error('Get courses error:', error)
    res.status(500).json({ message: 'Failed to fetch courses' })
  }
})

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    
    const courseResult = await query(`
      SELECT c.*, u.name as instructor_name, u.email as instructor_email
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
      WHERE c.id = $1
    `, [id])
    
    if (courseResult.rows.length === 0) {
      return res.status(404).json({ message: 'Course not found' })
    }
    
    const course = courseResult.rows[0]
    
    const studentsResult = await query(`
      SELECT u.id, u.name, u.email, u.student_id, e.grade, e.status, e.enrolled_at
      FROM enrollments e
      JOIN users u ON e.student_id = u.id
      WHERE e.course_id = $1
      ORDER BY u.name
    `, [id])
    
    const assignmentsResult = await query(`
      SELECT * FROM assignments WHERE course_id = $1 ORDER BY due_date
    `, [id])
    
    const announcementsResult = await query(`
      SELECT a.*, u.name as author_name
      FROM announcements a
      JOIN users u ON a.author_id = u.id
      WHERE a.course_id = $1
      ORDER BY a.created_at DESC
    `, [id])
    
    res.json({
      course,
      students: studentsResult.rows,
      assignments: assignmentsResult.rows,
      announcements: announcementsResult.rows
    })
  } catch (error) {
    console.error('Get course error:', error)
    res.status(500).json({ message: 'Failed to fetch course' })
  }
})

router.post('/', requireAuth, requireRole('instructor'), async (req, res) => {
  try {
    const { code, name, description, credits, semester, schedule, location } = req.body
    const instructorId = req.session.userId
    
    const result = await query(`
      INSERT INTO courses (code, name, description, instructor_id, credits, semester, schedule, location)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [code, name, description, instructorId, credits, semester, schedule, location])
    
    res.status(201).json({ course: result.rows[0], message: 'Course created successfully' })
  } catch (error) {
    console.error('Create course error:', error)
    res.status(500).json({ message: 'Failed to create course' })
  }
})

router.put('/:id', requireAuth, requireRole('instructor'), async (req, res) => {
  try {
    const { id } = req.params
    const { code, name, description, credits, semester, schedule, location } = req.body
    
    const result = await query(`
      UPDATE courses 
      SET code = $1, name = $2, description = $3, credits = $4, semester = $5, schedule = $6, location = $7
      WHERE id = $8 AND instructor_id = $9
      RETURNING *
    `, [code, name, description, credits, semester, schedule, location, id, req.session.userId])
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Course not found or unauthorized' })
    }
    
    res.json({ course: result.rows[0], message: 'Course updated successfully' })
  } catch (error) {
    console.error('Update course error:', error)
    res.status(500).json({ message: 'Failed to update course' })
  }
})

router.post('/:id/enroll', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const { id } = req.params
    const studentId = req.session.userId
    
    const existing = await query(
      'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [studentId, id]
    )
    
    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Already enrolled in this course' })
    }
    
    await query(
      'INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2)',
      [studentId, id]
    )
    
    res.json({ message: 'Successfully enrolled in course' })
  } catch (error) {
    console.error('Enroll error:', error)
    res.status(500).json({ message: 'Failed to enroll in course' })
  }
})

router.delete('/:id/enroll', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const { id } = req.params
    const studentId = req.session.userId
    
    await query(
      'DELETE FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [studentId, id]
    )
    
    res.json({ message: 'Successfully dropped course' })
  } catch (error) {
    console.error('Drop course error:', error)
    res.status(500).json({ message: 'Failed to drop course' })
  }
})

export default router
