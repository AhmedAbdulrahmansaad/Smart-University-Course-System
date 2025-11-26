import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { 
  BookOpen, Users, Clock, MapPin, FileText, Bell, 
  Plus, ArrowLeft, Calendar, Award
} from 'lucide-react'

export default function CourseDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [course, setCourse] = useState(null)
  const [students, setStudents] = useState([])
  const [assignments, setAssignments] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  
  const [showAssignmentModal, setShowAssignmentModal] = useState(false)
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false)
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', dueDate: '', maxPoints: 100 })
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', priority: 'normal' })

  useEffect(() => {
    fetchCourseDetails()
  }, [id])

  const fetchCourseDetails = async () => {
    try {
      const response = await fetch(`/api/courses/${id}`)
      const data = await response.json()
      setCourse(data.course)
      setStudents(data.students || [])
      setAssignments(data.assignments || [])
      setAnnouncements(data.announcements || [])
    } catch (error) {
      console.error('Failed to fetch course:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAssignment = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newAssignment, courseId: id })
      })
      if (response.ok) {
        setShowAssignmentModal(false)
        setNewAssignment({ title: '', description: '', dueDate: '', maxPoints: 100 })
        fetchCourseDetails()
      }
    } catch (error) {
      console.error('Failed to create assignment:', error)
    }
  }

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newAnnouncement, courseId: id })
      })
      if (response.ok) {
        setShowAnnouncementModal(false)
        setNewAnnouncement({ title: '', content: '', priority: 'normal' })
        fetchCourseDetails()
      }
    } catch (error) {
      console.error('Failed to create announcement:', error)
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    })
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-screen">Loading course...</div>
      </DashboardLayout>
    )
  }

  if (!course) {
    return (
      <DashboardLayout>
        <div className="card">
          <div className="empty-state">
            <BookOpen size={48} />
            <p>Course not found</p>
            <Link to="/courses" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Back to Courses
            </Link>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <Link to="/courses" className="btn btn-secondary" style={{ marginBottom: '1rem' }}>
        <ArrowLeft size={16} /> Back to Courses
      </Link>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>{course.code}</span>
            <h1 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>{course.name}</h1>
            <p style={{ color: 'var(--gray-500)' }}>{course.description}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {user?.role === 'instructor' && (
              <>
                <button onClick={() => setShowAssignmentModal(true)} className="btn btn-primary btn-sm">
                  <Plus size={16} /> Assignment
                </button>
                <button onClick={() => setShowAnnouncementModal(true)} className="btn btn-secondary btn-sm">
                  <Plus size={16} /> Announcement
                </button>
              </>
            )}
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gray-600)' }}>
            <Users size={18} />
            <span>{course.instructor_name}</span>
          </div>
          {course.schedule && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gray-600)' }}>
              <Clock size={18} />
              <span>{course.schedule}</span>
            </div>
          )}
          {course.location && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gray-600)' }}>
              <MapPin size={18} />
              <span>{course.location}</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gray-600)' }}>
            <Award size={18} />
            <span>{course.credits} Credits</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--gray-200)', paddingBottom: '0.5rem' }}>
        {['overview', 'assignments', 'announcements', ...(user?.role === 'instructor' ? ['students'] : [])].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            style={{ textTransform: 'capitalize' }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-2">
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Upcoming Assignments</h3>
            {assignments.length === 0 ? (
              <p style={{ color: 'var(--gray-500)' }}>No assignments yet</p>
            ) : (
              <div className="item-list">
                {assignments.slice(0, 3).map((assignment) => (
                  <div key={assignment.id} className="item-card">
                    <div className="item-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
                      <FileText size={20} />
                    </div>
                    <div className="item-content">
                      <div className="item-title">{assignment.title}</div>
                      <div className="item-meta">Due: {formatDate(assignment.due_date)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card">
            <h3 style={{ marginBottom: '1rem' }}>Recent Announcements</h3>
            {announcements.length === 0 ? (
              <p style={{ color: 'var(--gray-500)' }}>No announcements yet</p>
            ) : (
              <div className="item-list">
                {announcements.slice(0, 3).map((announcement) => (
                  <div key={announcement.id} className="item-card">
                    <div className="item-icon" style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent)' }}>
                      <Bell size={20} />
                    </div>
                    <div className="item-content">
                      <div className="item-title">{announcement.title}</div>
                      <div className="item-meta">{formatDate(announcement.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="card">
          {assignments.length === 0 ? (
            <div className="empty-state">
              <FileText size={48} />
              <p>No assignments yet</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Due Date</th>
                    <th>Max Points</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((assignment) => (
                    <tr key={assignment.id}>
                      <td>{assignment.title}</td>
                      <td>{formatDate(assignment.due_date)}</td>
                      <td>{assignment.max_points}</td>
                      <td>
                        <span className={`badge ${new Date(assignment.due_date) < new Date() ? 'badge-danger' : 'badge-success'}`}>
                          {new Date(assignment.due_date) < new Date() ? 'Past Due' : 'Open'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'announcements' && (
        <div className="card">
          {announcements.length === 0 ? (
            <div className="empty-state">
              <Bell size={48} />
              <p>No announcements yet</p>
            </div>
          ) : (
            <div className="item-list">
              {announcements.map((announcement) => (
                <div key={announcement.id} style={{ padding: '1rem', borderBottom: '1px solid var(--gray-200)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <h4>{announcement.title}</h4>
                    {announcement.priority === 'high' && <span className="badge badge-danger">Important</span>}
                  </div>
                  <p style={{ color: 'var(--gray-600)', marginBottom: '0.5rem' }}>{announcement.content}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                    Posted by {announcement.author_name} on {formatDate(announcement.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'students' && user?.role === 'instructor' && (
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Enrolled Students ({students.length})</h3>
          {students.length === 0 ? (
            <div className="empty-state">
              <Users size={48} />
              <p>No students enrolled yet</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Student ID</th>
                    <th>Email</th>
                    <th>Enrolled</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>{student.name}</td>
                      <td>{student.student_id || 'N/A'}</td>
                      <td>{student.email}</td>
                      <td>{formatDate(student.enrolled_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showAssignmentModal && (
        <div className="modal-overlay" onClick={() => setShowAssignmentModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Assignment</h2>
              <button onClick={() => setShowAssignmentModal(false)} className="btn btn-secondary btn-sm">×</button>
            </div>
            <form onSubmit={handleCreateAssignment}>
              <div className="modal-body">
                <div className="input-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={newAssignment.title}
                    onChange={(e) => setNewAssignment({...newAssignment, title: e.target.value})}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Description</label>
                  <textarea
                    value={newAssignment.description}
                    onChange={(e) => setNewAssignment({...newAssignment, description: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label>Due Date</label>
                  <input
                    type="datetime-local"
                    value={newAssignment.dueDate}
                    onChange={(e) => setNewAssignment({...newAssignment, dueDate: e.target.value})}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Max Points</label>
                  <input
                    type="number"
                    value={newAssignment.maxPoints}
                    onChange={(e) => setNewAssignment({...newAssignment, maxPoints: parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowAssignmentModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAnnouncementModal && (
        <div className="modal-overlay" onClick={() => setShowAnnouncementModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Post Announcement</h2>
              <button onClick={() => setShowAnnouncementModal(false)} className="btn btn-secondary btn-sm">×</button>
            </div>
            <form onSubmit={handleCreateAnnouncement}>
              <div className="modal-body">
                <div className="input-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={newAnnouncement.title}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Content</label>
                  <textarea
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
                    required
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
                <button type="button" onClick={() => setShowAnnouncementModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Post</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
