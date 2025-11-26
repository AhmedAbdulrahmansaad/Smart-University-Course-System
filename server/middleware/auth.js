import { query } from '../models/database.js'

export function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Authentication required' })
  }
  next()
}

export function requireRole(...roles) {
  return async (req, res, next) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ message: 'Authentication required' })
      }
      
      const result = await query('SELECT role FROM users WHERE id = $1', [req.session.userId])
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'User not found' })
      }
      
      const userRole = result.rows[0].role
      
      if (!roles.includes(userRole)) {
        return res.status(403).json({ message: 'Access denied' })
      }
      
      next()
    } catch (error) {
      console.error('Role check error:', error)
      res.status(500).json({ message: 'Authorization failed' })
    }
  }
}
