import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { 
  BookOpen, 
  Users, 
  FileText, 
  Bell,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle
} from 'lucide-react'

export default function InstructorDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    pendingSubmissions: 0,
    announcements: 0
  })
  const [courses, setCourses] = useState([])
  const [recentSubmissions, setRecentSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCourseModal, setShowCourseModal] = useState(false)
  const [newCourse, setNewCourse] = useState({
    code: '',
    name: '',
    description: '',
    credits: 3,
    semester: '',
    schedule: '',
    location: ''
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [coursesRes, assignmentsRes, announcementsRes] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/assignments'),
        fetch('/api/announcements')
      ])
      
      const coursesData = await coursesRes.json()
      const assignmentsData = await assignmentsRes.json()
      const announcementsData = await announcementsRes.json()
      
      const myCourses = coursesData.courses || []
      const totalStudents = myCourses.reduce((sum, c) => sum + (parseInt(c.student_count) || 0), 0)
      const assignments = assignmentsData.assignments || []
      const pending = assignments.reduce((sum, a) => sum + (parseInt(a.total_students) || 0) - (parseInt(a.submission_count) || 0), 0)
      
      setStats({
        totalCourses: myCourses.length,
        totalStudents,
        pendingSubmissions: Math.max(0, pending),
        announcements: announcementsData.announcements?.length || 0
      })
      
      setCourses(myCourses.slice(0, 5))
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCourse)
      })
      
      if (response.ok) {
        setShowCourseModal(false)
        setNewCourse({
          code: '',
          name: '',
          description: '',
          credits: 3,
          semester: '',
          schedule: '',
          location: ''
        })
        fetchDashboardData()
      }
    } catch (error) {
      console.error('Failed to create course:', error)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-screen">Loading dashboard...</div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p>Manage your courses and track student progress</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon primary">
              <BookOpen size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.totalCourses}</div>
          <div className="stat-card-label">My Courses</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon success">
              <Users size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.totalStudents}</div>
          <div className="stat-card-label">Total Students</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon warning">
              <Clock size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.pendingSubmissions}</div>
          <div className="stat-card-label">Pending Reviews</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon accent">
              <Bell size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.announcements}</div>
          <div className="stat-card-label">Announcements</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>My Courses</h2>
            <button onClick={() => setShowCourseModal(true)} className="btn btn-primary btn-sm">
              <Plus size={16} /> New Course
            </button>
          </div>
          <div className="section-content">
            {courses.length === 0 ? (
              <div className="empty-state">
                <BookOpen size={48} />
                <p>No courses yet. Create your first course!</p>
                <button onClick={() => setShowCourseModal(true)} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  <Plus size={16} /> Create Course
                </button>
              </div>
            ) : (
              <div className="item-list">
                {courses.map((course) => (
                  <Link to={`/courses/${course.id}`} key={course.id} className="item-card">
                    <div className="item-icon" style={{ background: 'rgba(37, 99, 235, 0.1)', color: 'var(--primary)' }}>
                      <BookOpen size={20} />
                    </div>
                    <div className="item-content">
                      <div className="item-title">{course.name}</div>
                      <div className="item-subtitle">{course.code}</div>
                      <div className="item-meta">
                        <span className="badge badge-primary">{course.student_count || 0} students</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="section-content">
            <div className="quick-actions">
              <button onClick={() => setShowCourseModal(true)} className="quick-action-btn">
                <Plus size={20} color="var(--primary)" />
                <span>Create Course</span>
              </button>
              <Link to="/assignments" className="quick-action-btn">
                <FileText size={20} color="var(--warning)" />
                <span>Manage Assignments</span>
              </Link>
              <Link to="/announcements" className="quick-action-btn">
                <Bell size={20} color="var(--accent)" />
                <span>Post Announcement</span>
              </Link>
              <Link to="/courses" className="quick-action-btn">
                <BookOpen size={20} color="var(--success)" />
                <span>View All Courses</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {showCourseModal && (
        <div className="modal-overlay" onClick={() => setShowCourseModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Course</h2>
              <button onClick={() => setShowCourseModal(false)} className="btn btn-secondary btn-sm">×</button>
            </div>
            <form onSubmit={handleCreateCourse}>
              <div className="modal-body">
                <div className="input-group">
                  <label>Course Code</label>
                  <input
                    type="text"
                    value={newCourse.code}
                    onChange={(e) => setNewCourse({...newCourse, code: e.target.value})}
                    placeholder="e.g., CS101"
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Course Name</label>
                  <input
                    type="text"
                    value={newCourse.name}
                    onChange={(e) => setNewCourse({...newCourse, name: e.target.value})}
                    placeholder="e.g., Introduction to Programming"
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Description</label>
                  <textarea
                    value={newCourse.description}
                    onChange={(e) => setNewCourse({...newCourse, description: e.target.value})}
                    placeholder="Course description..."
                  />
                </div>
                <div className="input-group">
                  <label>Credits</label>
                  <input
                    type="number"
                    value={newCourse.credits}
                    onChange={(e) => setNewCourse({...newCourse, credits: parseInt(e.target.value)})}
                    min="1"
                    max="6"
                  />
                </div>
                <div className="input-group">
                  <label>Semester</label>
                  <input
                    type="text"
                    value={newCourse.semester}
                    onChange={(e) => setNewCourse({...newCourse, semester: e.target.value})}
                    placeholder="e.g., Fall 2024"
                  />
                </div>
                <div className="input-group">
                  <label>Schedule</label>
                  <input
                    type="text"
                    value={newCourse.schedule}
                    onChange={(e) => setNewCourse({...newCourse, schedule: e.target.value})}
                    placeholder="e.g., Mon/Wed 10:00 AM"
                  />
                </div>
                <div className="input-group">
                  <label>Location</label>
                  <input
                    type="text"
                    value={newCourse.location}
                    onChange={(e) => setNewCourse({...newCourse, location: e.target.value})}
                    placeholder="e.g., Room 301"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowCourseModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
