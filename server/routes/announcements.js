import express from 'express'
import { query } from '../models/database.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId
    const userResult = await query('SELECT role FROM users WHERE id = $1', [userId])
    const userRole = userResult.rows[0]?.role

    let announcements
    if (userRole === 'instructor') {
      announcements = await query(`
        SELECT a.*, c.name as course_name, c.code as course_code, u.name as author_name
        FROM announcements a
        JOIN courses c ON a.course_id = c.id
        JOIN users u ON a.author_id = u.id
        WHERE c.instructor_id = $1
        ORDER BY a.created_at DESC
      `, [userId])
    } else {
      announcements = await query(`
        SELECT a.*, c.name as course_name, c.code as course_code, u.name as author_name
        FROM announcements a
        JOIN courses c ON a.course_id = c.id
        JOIN users u ON a.author_id = u.id
        JOIN enrollments e ON c.id = e.course_id AND e.student_id = $1
        ORDER BY a.created_at DESC
      `, [userId])
    }

    res.json({ announcements: announcements.rows })
  } catch (error) {
    console.error('Get announcements error:', error)
    res.status(500).json({ message: 'Failed to fetch announcements' })
  }
})

router.post('/', requireAuth, requireRole('instructor'), async (req, res) => {
  try {
    const { courseId, title, content, priority } = req.body
    const authorId = req.session.userId
    
    const courseCheck = await query(
      'SELECT id FROM courses WHERE id = $1 AND instructor_id = $2',
      [courseId, authorId]
    )
    
    if (courseCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Not authorized to post announcement for this course' })
    }
    
    const result = await query(`
      INSERT INTO announcements (course_id, author_id, title, content, priority)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [courseId, authorId, title, content, priority || 'normal'])
    
    res.status(201).json({ announcement: result.rows[0], message: 'Announcement posted successfully' })
  } catch (error) {
    console.error('Create announcement error:', error)
    res.status(500).json({ message: 'Failed to create announcement' })
  }
})

router.delete('/:id', requireAuth, requireRole('instructor'), async (req, res) => {
  try {
    const { id } = req.params
    
    const result = await query(`
      DELETE FROM announcements 
      WHERE id = $1 AND author_id = $2
      RETURNING id
    `, [id, req.session.userId])
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Announcement not found or unauthorized' })
    }
    
    res.json({ message: 'Announcement deleted successfully' })
  } catch (error) {
    console.error('Delete announcement error:', error)
    res.status(500).json({ message: 'Failed to delete announcement' })
  }
})

export default router
