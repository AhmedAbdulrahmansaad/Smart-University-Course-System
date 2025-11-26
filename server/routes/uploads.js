import express from 'express'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import { query } from '../models/database.js'
import { requireAuth } from '../middleware/auth.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'))
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + '-' + file.originalname)
  }
})

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png',
      'image/gif',
      'text/plain',
      'application/zip'
    ]
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('File type not allowed'), false)
    }
  }
})

const router = express.Router()

router.post('/', requireAuth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }
    
    const { courseId } = req.body
    const userId = req.session.userId
    
    const result = await query(`
      INSERT INTO files (filename, original_name, file_path, file_size, mime_type, uploaded_by, course_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [
      req.file.filename,
      req.file.originalname,
      `/uploads/${req.file.filename}`,
      req.file.size,
      req.file.mimetype,
      userId,
      courseId || null
    ])
    
    res.json({ 
      file: result.rows[0],
      url: `/uploads/${req.file.filename}`,
      message: 'File uploaded successfully' 
    })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ message: 'Failed to upload file' })
  }
})

router.get('/course/:courseId', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.params
    
    const result = await query(`
      SELECT f.*, u.name as uploaded_by_name
      FROM files f
      JOIN users u ON f.uploaded_by = u.id
      WHERE f.course_id = $1
      ORDER BY f.created_at DESC
    `, [courseId])
    
    res.json({ files: result.rows })
  } catch (error) {
    console.error('Get files error:', error)
    res.status(500).json({ message: 'Failed to fetch files' })
  }
})

export default router
