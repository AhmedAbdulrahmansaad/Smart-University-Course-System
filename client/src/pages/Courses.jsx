import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { BookOpen, Users, Clock, MapPin, Plus, Search, Check } from 'lucide-react'

export default function Courses() {
  const { user } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses')
      const data = await response.json()
      setCourses(data.courses || [])
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async (courseId) => {
    try {
      const response = await fetch(`/api/courses/${courseId}/enroll`, {
        method: 'POST'
      })
      if (response.ok) {
        fetchCourses()
      }
    } catch (error) {
      console.error('Failed to enroll:', error)
    }
  }

  const handleDrop = async (courseId) => {
    if (!confirm('Are you sure you want to drop this course?')) return
    try {
      const response = await fetch(`/api/courses/${courseId}/enroll`, {
        method: 'DELETE'
      })
      if (response.ok) {
        fetchCourses()
      }
    } catch (error) {
      console.error('Failed to drop course:', error)
    }
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          course.code.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (filter === 'enrolled') return matchesSearch && course.enrollment_status === 'enrolled'
    if (filter === 'available') return matchesSearch && course.enrollment_status !== 'enrolled'
    return matchesSearch
  })

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-screen">Loading courses...</div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <h1>{user?.role === 'instructor' ? 'My Courses' : 'Courses'}</h1>
        <p>{user?.role === 'instructor' ? 'Manage your courses' : 'Browse and enroll in courses'}</p>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '2.75rem', width: '100%' }}
            />
          </div>
          {user?.role === 'student' && (
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{ minWidth: '150px' }}
            >
              <option value="all">All Courses</option>
              <option value="enrolled">Enrolled</option>
              <option value="available">Available</option>
            </select>
          )}
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <BookOpen size={48} />
            <p>No courses found</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-3">
          {filteredCourses.map((course) => (
            <div key={course.id} className="card">
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span className="badge badge-primary">{course.code}</span>
                  {course.enrollment_status === 'enrolled' && (
                    <span className="badge badge-success">Enrolled</span>
                  )}
                </div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                  {course.name}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', marginBottom: '1rem' }}>
                  {course.description?.substring(0, 100) || 'No description available'}
                  {course.description?.length > 100 ? '...' : ''}
                </p>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Users size={16} />
                  <span>{course.instructor_name || 'TBA'}</span>
                </div>
                {course.schedule && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={16} />
                    <span>{course.schedule}</span>
                  </div>
                )}
                {course.location && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={16} />
                    <span>{course.location}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Link to={`/courses/${course.id}`} className="btn btn-secondary" style={{ flex: 1 }}>
                  View Details
                </Link>
                {user?.role === 'student' && (
                  course.enrollment_status === 'enrolled' ? (
                    <button onClick={() => handleDrop(course.id)} className="btn btn-danger">
                      Drop
                    </button>
                  ) : (
                    <button onClick={() => handleEnroll(course.id)} className="btn btn-primary">
                      <Plus size={16} /> Enroll
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}
