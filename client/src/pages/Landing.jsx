import { Link } from 'react-router-dom'
import { GraduationCap, BookOpen, Users, Clock, CheckCircle, ArrowRight } from 'lucide-react'
import '../styles/landing.css'

export default function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="container">
          <Link to="/" className="logo">
            <GraduationCap size={32} />
            <span>UniCourse</span>
          </Link>
          <div className="nav-links">
            <Link to="/login" className="btn btn-secondary">Login</Link>
            <Link to="/register" className="btn btn-primary">Get Started</Link>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="container">
          <div className="hero-content">
            <h1>Modern University Course Management</h1>
            <p>
              A faster, easier way for students to access academic services. 
              Manage courses, assignments, and requests all in one place.
            </p>
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-primary btn-lg">
                Start Now <ArrowRight size={20} />
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">
                Sign In
              </Link>
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-card">
              <div className="hero-card-header">
                <div className="avatar-group">
                  <div className="avatar">S</div>
                  <div className="avatar">M</div>
                  <div className="avatar">J</div>
                </div>
                <span>50+ Active Students</span>
              </div>
              <div className="hero-stats">
                <div className="stat">
                  <span className="stat-value">12</span>
                  <span className="stat-label">Courses</span>
                </div>
                <div className="stat">
                  <span className="stat-value">48</span>
                  <span className="stat-label">Assignments</span>
                </div>
                <div className="stat">
                  <span className="stat-value">98%</span>
                  <span className="stat-label">Satisfaction</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="features">
        <div className="container">
          <h2>Everything You Need</h2>
          <p className="section-subtitle">
            Designed to make academic life simpler for students and instructors
          </p>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <BookOpen size={28} />
              </div>
              <h3>Course Management</h3>
              <p>Browse, enroll, and manage all your courses from a single dashboard</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Clock size={28} />
              </div>
              <h3>Assignment Tracking</h3>
              <p>Never miss a deadline with organized assignment views and reminders</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <Users size={28} />
              </div>
              <h3>Easy Communication</h3>
              <p>Stay updated with announcements and connect with instructors</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <CheckCircle size={28} />
              </div>
              <h3>Quick Requests</h3>
              <p>Submit academic requests instantly and track their progress</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta">
        <div className="container">
          <h2>Ready to Get Started?</h2>
          <p>Join the modern way of managing your academic journey</p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Create Your Account <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <GraduationCap size={24} />
              <span>UniCourse</span>
            </div>
            <p>University Course Management System - Graduation Project</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
