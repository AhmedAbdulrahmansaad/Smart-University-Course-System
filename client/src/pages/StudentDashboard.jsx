import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { 
  BookOpen, 
  FileText, 
  Bell, 
  Clock, 
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Plus
} from 'lucide-react'

export default function StudentDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    enrolledCourses: 0,
    pendingAssignments: 0,
    completedAssignments: 0,
    announcements: 0
  })
  const [upcomingAssignments, setUpcomingAssignments] = useState([])
  const [recentAnnouncements, setRecentAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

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
      
      const enrolled = coursesData.courses?.filter(c => c.enrollment_status === 'enrolled') || []
      const assignments = assignmentsData.assignments || []
      const pending = assignments.filter(a => !a.submission_id && new Date(a.due_date) > new Date())
      const completed = assignments.filter(a => a.submission_id)
      
      setStats({
        enrolledCourses: enrolled.length,
        pendingAssignments: pending.length,
        completedAssignments: completed.length,
        announcements: announcementsData.announcements?.length || 0
      })
      
      setUpcomingAssignments(pending.slice(0, 5))
      setRecentAnnouncements((announcementsData.announcements || []).slice(0, 5))
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getDaysUntil = (date) => {
    const days = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24))
    if (days < 0) return 'Overdue'
    if (days === 0) return 'Due today'
    if (days === 1) return 'Due tomorrow'
    return `${days} days left`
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
        <p>Here's an overview of your academic progress</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon primary">
              <BookOpen size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.enrolledCourses}</div>
          <div className="stat-card-label">Enrolled Courses</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon warning">
              <Clock size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.pendingAssignments}</div>
          <div className="stat-card-label">Pending Assignments</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon success">
              <CheckCircle size={24} />
            </div>
          </div>
          <div className="stat-card-value">{stats.completedAssignments}</div>
          <div className="stat-card-label">Completed</div>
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
            <h2>Upcoming Assignments</h2>
            <Link to="/assignments" className="btn btn-secondary btn-sm">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="section-content">
            {upcomingAssignments.length === 0 ? (
              <div className="empty-state">
                <CheckCircle size={48} />
                <p>No pending assignments</p>
              </div>
            ) : (
              <div className="item-list">
                {upcomingAssignments.map((assignment) => (
                  <Link to={`/assignments`} key={assignment.id} className="item-card">
                    <div className="item-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
                      <FileText size={20} />
                    </div>
                    <div className="item-content">
                      <div className="item-title">{assignment.title}</div>
                      <div className="item-subtitle">{assignment.course_name}</div>
                      <div className="item-meta">
                        <span className={new Date(assignment.due_date) < new Date() ? 'badge badge-danger' : 'badge badge-warning'}>
                          {getDaysUntil(assignment.due_date)}
                        </span>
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
            <h2>Recent Announcements</h2>
            <Link to="/announcements" className="btn btn-secondary btn-sm">
              View All
            </Link>
          </div>
          <div className="section-content">
            {recentAnnouncements.length === 0 ? (
              <div className="empty-state">
                <Bell size={48} />
                <p>No announcements yet</p>
              </div>
            ) : (
              <div className="item-list">
                {recentAnnouncements.map((announcement) => (
                  <div key={announcement.id} className="item-card">
                    <div className="item-icon" style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--accent)' }}>
                      <Bell size={20} />
                    </div>
                    <div className="item-content">
                      <div className="item-title">{announcement.title}</div>
                      <div className="item-subtitle">{announcement.course_name}</div>
                      <div className="item-meta">{formatDate(announcement.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="dashboard-section" style={{ marginTop: '1.5rem' }}>
        <div className="section-header">
          <h2>Quick Actions</h2>
        </div>
        <div className="section-content">
          <div className="quick-actions" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <Link to="/courses" className="quick-action-btn">
              <BookOpen size={20} color="var(--primary)" />
              <span>Browse Courses</span>
            </Link>
            <Link to="/assignments" className="quick-action-btn">
              <FileText size={20} color="var(--warning)" />
              <span>View Assignments</span>
            </Link>
            <Link to="/requests" className="quick-action-btn">
              <Plus size={20} color="var(--success)" />
              <span>New Request</span>
            </Link>
            <Link to="/profile" className="quick-action-btn">
              <AlertCircle size={20} color="var(--accent)" />
              <span>Update Profile</span>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
