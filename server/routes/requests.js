import express from 'express'
import { query } from '../models/database.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId
    const userResult = await query('SELECT role FROM users WHERE id = $1', [userId])
    const userRole = userResult.rows[0]?.role

    let requests
    if (userRole === 'instructor') {
      requests = await query(`
        SELECT r.*, u.name as student_name, u.student_id, u.email as student_email
        FROM academic_requests r
        JOIN users u ON r.student_id = u.id
        ORDER BY r.created_at DESC
      `)
    } else {
      requests = await query(`
        SELECT * FROM academic_requests 
        WHERE student_id = $1
        ORDER BY created_at DESC
      `, [userId])
    }

    res.json({ requests: requests.rows })
  } catch (error) {
    console.error('Get requests error:', error)
    res.status(500).json({ message: 'Failed to fetch requests' })
  }
})

router.post('/', requireAuth, requireRole('student'), async (req, res) => {
  try {
    const { requestType, title, description } = req.body
    const studentId = req.session.userId
    
    const result = await query(`
      INSERT INTO academic_requests (student_id, request_type, title, description)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `, [studentId, requestType, title, description])
    
    res.status(201).json({ request: result.rows[0], message: 'Request submitted successfully' })
  } catch (error) {
    console.error('Create request error:', error)
    res.status(500).json({ message: 'Failed to submit request' })
  }
})

router.put('/:id/respond', requireAuth, requireRole('instructor'), async (req, res) => {
  try {
    const { id } = req.params
    const { status, response } = req.body
    
    const result = await query(`
      UPDATE academic_requests 
      SET status = $1, response = $2, resolved_at = CASE WHEN $1 != 'pending' THEN CURRENT_TIMESTAMP ELSE NULL END
      WHERE id = $3
      RETURNING *
    `, [status, response, id])
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Request not found' })
    }
    
    res.json({ request: result.rows[0], message: 'Response saved successfully' })
  } catch (error) {
    console.error('Respond to request error:', error)
    res.status(500).json({ message: 'Failed to respond to request' })
  }
})

export default router
