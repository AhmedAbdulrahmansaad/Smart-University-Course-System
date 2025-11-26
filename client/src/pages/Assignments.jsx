import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { FileText, Upload, Check, Clock, X, ChevronDown, ChevronUp } from 'lucide-react'

export default function Assignments() {
  const { user } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [submissionContent, setSubmissionContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchAssignments()
  }, [])

  const fetchAssignments = async () => {
    try {
      const response = await fetch('/api/assignments')
      const data = await response.json()
      setAssignments(data.assignments || [])
    } catch (error) {
      console.error('Failed to fetch assignments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (assignmentId) => {
    setSubmitting(true)
    try {
      const response = await fetch(`/api/assignments/${assignmentId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: submissionContent })
      })
      if (response.ok) {
        setSubmissionContent('')
        setExpandedId(null)
        fetchAssignments()
      }
    } catch (error) {
      console.error('Failed to submit:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatus = (assignment) => {
    if (assignment.submission_id) {
      if (assignment.grade !== null) return { label: 'Graded', color: 'success' }
      return { label: 'Submitted', color: 'primary' }
    }
    if (new Date(assignment.due_date) < new Date()) return { label: 'Past Due', color: 'danger' }
    return { label: 'Pending', color: 'warning' }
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
        <div className="loading-screen">Loading assignments...</div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <h1>Assignments</h1>
        <p>{user?.role === 'instructor' ? 'Manage and grade assignments' : 'View and submit your assignments'}</p>
      </div>

      {assignments.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <FileText size={48} />
            <p>No assignments yet</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {assignments.map((assignment) => {
            const status = getStatus(assignment)
            const isExpanded = expandedId === assignment.id
            
            return (
              <div key={assignment.id} className="card">
                <div 
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                  onClick={() => setExpandedId(isExpanded ? null : assignment.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ 
                      width: '48px', 
                      height: '48px', 
                      borderRadius: 'var(--radius)', 
                      background: 'rgba(245, 158, 11, 0.1)', 
                      color: 'var(--warning)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <FileText size={24} />
                    </div>
                    <div>
                      <h3 style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{assignment.title}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                        <span>{assignment.course_code} - {assignment.course_name}</span>
                        <span>{assignment.max_points} points</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span className={`badge badge-${status.color}`}>{status.label}</span>
                      {assignment.grade !== null && (
                        <div style={{ marginTop: '0.25rem', fontWeight: '600' }}>
                          {assignment.grade}/{assignment.max_points}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gray-400)' }}>
                      <Clock size={16} />
                      <span style={{ fontSize: '0.875rem' }}>{getDaysUntil(assignment.due_date)}</span>
                    </div>
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--gray-200)' }}>
                    <div style={{ marginBottom: '1rem' }}>
                      <h4 style={{ marginBottom: '0.5rem' }}>Description</h4>
                      <p style={{ color: 'var(--gray-600)' }}>{assignment.description || 'No description provided'}</p>
                    </div>
                    
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Due Date:</strong> {formatDate(assignment.due_date)}
                    </div>

                    {user?.role === 'student' && !assignment.submission_id && new Date(assignment.due_date) > new Date() && (
                      <div style={{ marginTop: '1rem' }}>
                        <h4 style={{ marginBottom: '0.5rem' }}>Submit Assignment</h4>
                        <div className="input-group">
                          <textarea
                            value={submissionContent}
                            onChange={(e) => setSubmissionContent(e.target.value)}
                            placeholder="Enter your answer or paste a link to your work..."
                            style={{ minHeight: '120px' }}
                          />
                        </div>
                        <button 
                          onClick={() => handleSubmit(assignment.id)}
                          className="btn btn-primary"
                          disabled={submitting || !submissionContent.trim()}
                        >
                          <Upload size={16} />
                          {submitting ? 'Submitting...' : 'Submit Assignment'}
                        </button>
                      </div>
                    )}

                    {assignment.submission_id && (
                      <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
                        <h4 style={{ marginBottom: '0.5rem', color: 'var(--success)' }}>
                          <Check size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
                          Submitted
                        </h4>
                        <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                          Submitted on {formatDate(assignment.submitted_at)}
                        </p>
                        {assignment.feedback && (
                          <div style={{ marginTop: '0.5rem' }}>
                            <strong>Feedback:</strong>
                            <p style={{ color: 'var(--gray-600)' }}>{assignment.feedback}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {user?.role === 'instructor' && (
                      <div style={{ marginTop: '1rem' }}>
                        <span className="badge badge-primary">
                          {assignment.submission_count || 0} / {assignment.total_students || 0} submitted
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </DashboardLayout>
  )
}
