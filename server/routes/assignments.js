import express from 'express'
import { query } from '../models/database.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId
    const userResult = await query('SELECT role FROM users WHERE id = $1', [userId])
    const userRole = userResult.rows[0]?.role

    let assignments
    if (userRole === 'instructor') {
      assignments = await query(`
        SELECT a.*, c.name as course_name, c.code as course_code,
          (SELECT COUNT(*) FROM submissions WHERE assignment_id = a.id) as submission_count,
          (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as total_students
        FROM assignments a
        JOIN courses c ON a.course_id = c.id
        WHERE c.instructor_id = $1
        ORDER BY a.due_date
      `, [userId])
    } else {
      assignments = await query(`
        SELECT a.*, c.name as course_name, c.code as course_code,
          s.id as submission_id, s.submitted_at, s.grade, s.feedback
        FROM assignments a
        JOIN courses c ON a.course_id = c.id
        JOIN enrollments e ON c.id = e.course_id AND e.student_id = $1
        LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = $1
        ORDER BY a.due_date
      `, [userId])
    }

    res.json({ assignments: assignments.rows })
  } catch (error) {
    console.error('Get assignments error:', error)
    res.status(500).json({ message: 'Failed to fetch assignments' })
  }
})

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.session.userId
    
    const assignmentResult = await query(`
      SELECT a.*, c.name as course_name, c.code as course_code
      FROM assignments a
      JOIN courses c ON a.course_id = c.id
      WHERE a.id = $1
    `, [id])
    
    if (assignmentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Assignment not found' })
    }
    
    const assignment = assignmentResult.rows[0]
    
    const userResult = await query('SELECT role FROM users WHERE id = $1', [userId])
    const userRole = userResult.rows[0]?.role
    
    let submissions = []
    if (userRole === 'instructor') {
      const submissionsResult = await query(`
        SELECT s.*, u.name as student_name, u.student_id
        FROM submissions s
        JOIN users u ON s.student_id = u.id
        WHERE s.assignment_id = $1
        ORDER BY s.submitted_at DESC
      `, [id])
      submissions = submissionsResult.rows
    } else {
      const submissionResult = await query(`
        SELECT * FROM submissions 
        WHERE assignment_id = $1 AND student_id = $2
      `, [id, userId])
      submissions = submissionResult.rows
    }
    
    res.json({ assignment, submissions })
  } catch (error) {
    console.error('Get assignment error:', error)
    res.status(500).json({ message: 'Failed to fetch assignment' })
  }
})

router.post('/', requireAuth, requireRole('instructor'), async (req, res) => {
  try {
    const { courseId, title, description, dueDate, maxPoints, fileUrl } = req.body
    
    const courseCheck = await query(
      'SELECT id FROM courses WHERE id = $1 AND instructor_id = $2',
      [courseId, req.session.userId]
    )
    
    if (courseCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Not authorized to create assignment for this course' })
    }
    
    const result = await query(`
      INSERT INTO assignments (course_id, title, description, due_date, max_points, file_url)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [courseId, title, description, dueDate, maxPoints || 100, fileUrl])
    
    res.status(201).json({ assignment: result.rows[0], message: 'Assignment created successfully' })
  } catch (error) {
    console.error('Create assignment error:', error)
    res.status(500).json({ message: 'Failed to create assignment' })
  }
})

router.post('/:id/submit', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const { id } = req.params
    const { content, fileUrl } = req.body
    const studentId = req.session.userId
    
    const existing = await query(
      'SELECT id FROM submissions WHERE assignment_id = $1 AND student_id = $2',
      [id, studentId]
    )
    
    let result
    if (existing.rows.length > 0) {
      result = await query(`
        UPDATE submissions 
        SET content = $1, file_url = $2, submitted_at = CURRENT_TIMESTAMP
        WHERE assignment_id = $3 AND student_id = $4
        RETURNING *
      `, [content, fileUrl, id, studentId])
    } else {
      result = await query(`
        INSERT INTO submissions (assignment_id, student_id, content, file_url)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `, [id, studentId, content, fileUrl])
    }
    
    res.json({ submission: result.rows[0], message: 'Assignment submitted successfully' })
  } catch (error) {
    console.error('Submit assignment error:', error)
    res.status(500).json({ message: 'Failed to submit assignment' })
  }
})

router.post('/:id/grade', requireAuth, requireRole('instructor'), async (req, res) => {
  try {
    const { id } = req.params
    const { submissionId, grade, feedback } = req.body
    
    const result = await query(`
      UPDATE submissions 
      SET grade = $1, feedback = $2, graded_at = CURRENT_TIMESTAMP
      WHERE id = $3
      RETURNING *
    `, [grade, feedback, submissionId])
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Submission not found' })
    }
    
    res.json({ submission: result.rows[0], message: 'Grade saved successfully' })
  } catch (error) {
    console.error('Grade assignment error:', error)
    res.status(500).json({ message: 'Failed to grade assignment' })
  }
})

export default router
