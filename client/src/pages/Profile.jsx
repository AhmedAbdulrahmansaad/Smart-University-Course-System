import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import DashboardLayout from '../components/DashboardLayout'
import { User, Mail, Building, CreditCard, Shield, Save } from 'lucide-react'

export default function Profile() {
  const { user } = useAuth()
  const [message, setMessage] = useState('')

  return (
    <DashboardLayout>
      <div className="dashboard-header">
        <h1>Profile</h1>
        <p>View and manage your account information</p>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)', 
              color: 'var(--white)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2rem',
              fontWeight: '600'
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.25rem' }}>{user?.name}</h2>
              <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
              <Mail size={20} color="var(--gray-400)" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Email Address</div>
                <div style={{ fontWeight: '500' }}>{user?.email}</div>
              </div>
            </div>

            {user?.role === 'student' && user?.studentId && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
                <CreditCard size={20} color="var(--gray-400)" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Student ID</div>
                  <div style={{ fontWeight: '500' }}>{user.studentId}</div>
                </div>
              </div>
            )}

            {user?.department && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
                <Building size={20} color="var(--gray-400)" />
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Department</div>
                  <div style={{ fontWeight: '500' }}>{user.department}</div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)' }}>
              <Shield size={20} color="var(--gray-400)" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginBottom: '0.25rem' }}>Account Type</div>
                <div style={{ fontWeight: '500', textTransform: 'capitalize' }}>{user?.role}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1.5rem' }}>Account Summary</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.1) 0%, rgba(37, 99, 235, 0.05) 100%)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '700', color: 'var(--primary)' }}>
                {user?.role === 'student' ? 'Student' : 'Instructor'}
              </div>
              <div style={{ color: 'var(--gray-500)' }}>Account Status: Active</div>
            </div>

            <div style={{ padding: '1rem', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius)' }}>
              <h4 style={{ marginBottom: '0.75rem', fontSize: '0.875rem', color: 'var(--gray-500)' }}>Quick Stats</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600', color: 'var(--gray-900)' }}>-</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                    {user?.role === 'student' ? 'Enrolled Courses' : 'Teaching Courses'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600', color: 'var(--gray-900)' }}>-</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                    {user?.role === 'student' ? 'Completed' : 'Students'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {message && (
            <div className="alert alert-success" style={{ marginTop: '1rem' }}>
              {message}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
