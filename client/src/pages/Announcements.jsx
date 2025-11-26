import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { Bell, Plus, Trash2, AlertTriangle } from 'lucide-react'

export default function Announcements() {
  const { user } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newAnnouncement, setNewAnnouncement] = useState({
    courseId: '',
    title: '',
    content: '',
    priority: 'normal'
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [announcementsRes, coursesRes] = await Promise.all([
        fetch('/api/announcements'),
        fetch('/api/courses')
      ])
      const announcementsData = await announcementsRes.json()
      const coursesData = await coursesRes.json()
      setAnnouncements(announcementsData.announcements || [])
      setCourses(coursesData.courses || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAnnouncement)
      })
      if (response.ok) {
        setShowModal(false)
        setNewAnnouncement({ courseId: '', title: '', content: '', priority: 'normal' })
        fetchData()
      }
    } catch (error) {
      console.error('Failed to create announcement:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return
    try {
      const response = await fetch(`/api/announcements/${id}`, { method: 'DELETE' })
      if (response.ok) {
        fetchData()
      }
    } catch (error) {
      console.error('Failed to delete:', error)
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-screen">Loading announcements...</div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Announcements</h1>
          <p>Stay updated with the latest news from your courses</p>
        </div>
        {user?.role === 'instructor' && (
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={16} /> New Announcement
          </button>
        )}
      </div>

      {announcements.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Bell size={48} />
            <p>No announcements yet</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {announcements.map((announcement) => (
            <div key={announcement.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: 'var(--radius)', 
                    background: announcement.priority === 'high' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(6, 182, 212, 0.1)', 
                    color: announcement.priority === 'high' ? 'var(--danger)' : 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {announcement.priority === 'high' ? <AlertTriangle size={24} /> : <Bell size={24} />}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ fontWeight: '600' }}>{announcement.title}</h3>
                      {announcement.priority === 'high' && (
                        <span className="badge badge-danger">Important</span>
                      )}
                    </div>
                    <span className="badge badge-primary" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
                      {announcement.course_code} - {announcement.course_name}
                    </span>
                    <p style={{ color: 'var(--gray-600)', marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>
                      {announcement.content}
                    </p>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                      Posted by {announcement.author_name} on {formatDate(announcement.created_at)}
                    </div>
                  </div>
                </div>
                {user?.role === 'instructor' && announcement.author_name === user.name && (
                  <button 
                    onClick={() => handleDelete(announcement.id)}
                    className="btn btn-secondary btn-sm"
                    style={{ color: 'var(--danger)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>New Announcement</h2>
              <button onClick={() => setShowModal(false)} className="btn btn-secondary btn-sm">×</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="input-group">
                  <label>Course</label>
                  <select
                    value={newAnnouncement.courseId}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, courseId: e.target.value})}
                    required
                  >
                    <option value="">Select a course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.code} - {course.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                    placeholder="Announcement title"
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Content</label>
                  <textarea
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
                    placeholder="Write your announcement..."
                    required
                    style={{ minHeight: '150px' }}
                  />
                </div>
                <div className="input-group">
                  <label>Priority</label>
                  <select
                    value={newAnnouncement.priority}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, priority: e.target.value})}
                  >
                    <option value="normal">Normal</option>
                    <option value="high">High (Important)</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Post Announcement</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
