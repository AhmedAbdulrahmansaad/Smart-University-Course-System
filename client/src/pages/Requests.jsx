import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { FileQuestion, Plus, Clock, CheckCircle, XCircle, MessageSquare } from 'lucide-react'

export default function Requests() {
  const { user } = useAuth()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newRequest, setNewRequest] = useState({
    requestType: '',
    title: '',
    description: ''
  })

  const requestTypes = [
    { value: 'transcript', label: 'Academic Transcript' },
    { value: 'enrollment_letter', label: 'Enrollment Verification Letter' },
    { value: 'recommendation', label: 'Letter of Recommendation' },
    { value: 'course_change', label: 'Course Add/Drop Request' },
    { value: 'grade_review', label: 'Grade Review Request' },
    { value: 'excuse', label: 'Absence Excuse' },
    { value: 'extension', label: 'Assignment Extension' },
    { value: 'other', label: 'Other Request' }
  ]

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const response = await fetch('/api/requests')
      const data = await response.json()
      setRequests(data.requests || [])
    } catch (error) {
      console.error('Failed to fetch requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRequest)
      })
      if (response.ok) {
        setShowModal(false)
        setNewRequest({ requestType: '', title: '', description: '' })
        fetchRequests()
      }
    } catch (error) {
      console.error('Failed to create request:', error)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle size={20} color="var(--success)" />
      case 'rejected': return <XCircle size={20} color="var(--danger)" />
      default: return <Clock size={20} color="var(--warning)" />
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-warning',
      approved: 'badge-success',
      rejected: 'badge-danger',
      in_review: 'badge-primary'
    }
    return badges[status] || 'badge-warning'
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="loading-screen">Loading requests...</div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Academic Requests</h1>
          <p>Submit and track your academic service requests</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus size={16} /> New Request
        </button>
      </div>

      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-card-value">{requests.length}</div>
          <div className="stat-card-label">Total Requests</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{requests.filter(r => r.status === 'pending').length}</div>
          <div className="stat-card-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{requests.filter(r => r.status === 'approved').length}</div>
          <div className="stat-card-label">Approved</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{requests.filter(r => r.status === 'rejected').length}</div>
          <div className="stat-card-label">Rejected</div>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <FileQuestion size={48} />
            <p>No requests yet</p>
            <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ marginTop: '1rem' }}>
              <Plus size={16} /> Submit Your First Request
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requests.map((request) => (
            <div key={request.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: 'var(--radius)', 
                    background: 'rgba(37, 99, 235, 0.1)', 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {getStatusIcon(request.status)}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ fontWeight: '600' }}>{request.title}</h3>
                      <span className={`badge ${getStatusBadge(request.status)}`} style={{ textTransform: 'capitalize' }}>
                        {request.status}
                      </span>
                    </div>
                    <span className="badge badge-secondary" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
                      {requestTypes.find(t => t.value === request.request_type)?.label || request.request_type}
                    </span>
                    <p style={{ color: 'var(--gray-600)', marginBottom: '0.75rem' }}>
                      {request.description}
                    </p>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                      Submitted on {formatDate(request.created_at)}
                      {request.resolved_at && ` • Resolved on ${formatDate(request.resolved_at)}`}
                    </div>
                    
                    {request.response && (
                      <div style={{ 
                        marginTop: '1rem', 
                        padding: '1rem', 
                        background: 'var(--gray-50)', 
                        borderRadius: 'var(--radius)',
                        borderLeft: `3px solid ${request.status === 'approved' ? 'var(--success)' : 'var(--danger)'}`
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: '500' }}>
                          <MessageSquare size={16} />
                          Response
                        </div>
                        <p style={{ color: 'var(--gray-600)' }}>{request.response}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>New Academic Request</h2>
              <button onClick={() => setShowModal(false)} className="btn btn-secondary btn-sm">×</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="input-group">
                  <label>Request Type</label>
                  <select
                    value={newRequest.requestType}
                    onChange={(e) => setNewRequest({...newRequest, requestType: e.target.value})}
                    required
                  >
                    <option value="">Select request type</option>
                    {requestTypes.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={newRequest.title}
                    onChange={(e) => setNewRequest({...newRequest, title: e.target.value})}
                    placeholder="Brief title for your request"
                    required
                  />
                </div>
                <div className="input-group">
                  <label>Description</label>
                  <textarea
                    value={newRequest.description}
                    onChange={(e) => setNewRequest({...newRequest, description: e.target.value})}
                    placeholder="Please provide details about your request..."
                    required
                    style={{ minHeight: '150px' }}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
