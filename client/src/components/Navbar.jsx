import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { 
  GraduationCap, 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Bell, 
  FileQuestion,
  User,
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'
import '../styles/navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    window.location.href = '/'
  }

  const studentLinks = [
    { to: '/student', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/courses', icon: BookOpen, label: 'Courses' },
    { to: '/assignments', icon: FileText, label: 'Assignments' },
    { to: '/announcements', icon: Bell, label: 'Announcements' },
    { to: '/requests', icon: FileQuestion, label: 'Requests' },
  ]

  const instructorLinks = [
    { to: '/instructor', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/courses', icon: BookOpen, label: 'My Courses' },
    { to: '/assignments', icon: FileText, label: 'Assignments' },
    { to: '/announcements', icon: Bell, label: 'Announcements' },
  ]

  const links = user?.role === 'instructor' ? instructorLinks : studentLinks

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={user?.role === 'instructor' ? '/instructor' : '/student'} className="navbar-brand">
          <GraduationCap size={28} />
          <span>UniCourse</span>
        </Link>

        <button 
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={`navbar-menu ${mobileMenuOpen ? 'open' : ''}`}>
          <div className="navbar-links">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`navbar-link ${location.pathname === link.to ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <link.icon size={18} />
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          <div className="navbar-user">
            <Link 
              to="/profile" 
              className={`navbar-link ${location.pathname === '/profile' ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <User size={18} />
              <span>{user?.name}</span>
            </Link>
            <button onClick={handleLogout} className="navbar-link logout-btn">
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
