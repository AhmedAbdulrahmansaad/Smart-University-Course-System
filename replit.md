# UniCourse - University Course Management System

## Project Overview
A modern, full-stack university course management system built as a graduation project. The system provides faster and easier access to academic services for both students and instructors, featuring real-time dashboards, course management, assignments, announcements, and academic requests.

**Goal:** Streamline university operations with an intuitive, responsive platform suitable for classroom presentation.

## Current Status
✅ **Production Ready** - All core features implemented and tested

## Tech Stack
- **Frontend:** React 18 + Vite (TypeScript support)
- **Backend:** Express.js with Node.js
- **Database:** PostgreSQL (Neon-backed via Replit)
- **UI Components:** Lucide React icons, custom CSS with design tokens
- **Authentication:** Session-based with JWT tokens
- **File Uploads:** Multer for handling file transfers

## Project Structure
```
.
├── client/                          # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx                 # Main router component
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global auth state management
│   │   ├── pages/
│   │   │   ├── Landing.jsx         # Public landing page
│   │   │   ├── Login.jsx           # Login form
│   │   │   ├── Register.jsx        # Registration form
│   │   │   ├── StudentDashboard.jsx # Student main interface
│   │   │   ├── InstructorDashboard.jsx # Instructor main interface
│   │   │   ├── Courses.jsx         # Course management
│   │   │   ├── Assignments.jsx     # Assignment view/submission
│   │   │   ├── Announcements.jsx   # Announcements feed
│   │   │   ├── Requests.jsx        # Academic requests form
│   │   │   └── Profile.jsx         # User profile page
│   │   ├── index.css               # Global styles
│   │   └── main.jsx                # Entry point
│   ├── package.json
│   └── vite.config.js              # Vite configuration
├── server/                          # Express backend
│   ├── index.js                    # Server entry point
│   ├── models/
│   │   └── database.js             # PostgreSQL schema & initialization
│   ├── routes/
│   │   ├── auth.js                 # Authentication endpoints
│   │   ├── courses.js              # Course endpoints
│   │   ├── assignments.js          # Assignment endpoints
│   │   ├── announcements.js        # Announcement endpoints
│   │   ├── requests.js             # Academic request endpoints
│   │   ├── users.js                # User endpoints
│   │   └── uploads.js              # File upload endpoints
│   ├── uploads/                    # Uploaded files storage
│   ├── package.json
│   └── .env                        # Server configuration
├── package.json                    # Root package config
└── replit.md                       # This file

```

## Database Schema

### Users Table
- `id` (PK): User identifier
- `name`: Full name
- `email`: Email address (unique)
- `password`: Hashed password
- `role`: 'student' or 'instructor'
- `studentId`: Student ID (for students)
- `instructorId`: Instructor ID (for instructors)
- `created_at`: Registration timestamp

### Courses Table
- `id` (PK): Course identifier
- `code`: Course code (e.g., CS101)
- `name`: Course name
- `instructor_id` (FK): Course instructor
- `description`: Course description
- `capacity`: Maximum students
- `created_at`: Creation timestamp

### Assignments Table
- `id` (PK): Assignment identifier
- `course_id` (FK): Associated course
- `title`: Assignment title
- `description`: Assignment details
- `due_date`: Deadline
- `file_path`: Assignment file location
- `created_by` (FK): Creating instructor
- `created_at`: Creation timestamp

### Announcements Table
- `id` (PK): Announcement identifier
- `course_id` (FK): Associated course
- `content`: Announcement text
- `created_by` (FK): Creating instructor
- `created_at`: Posting timestamp

### Requests Table
- `id` (PK): Request identifier
- `student_id` (FK): Requesting student
- `type`: Request type (grade_appeal, course_withdrawal, etc.)
- `description`: Request details
- `status`: 'pending', 'approved', 'rejected'
- `created_at`: Request timestamp

### CourseEnrollments Table
- `id` (PK): Enrollment identifier
- `course_id` (FK): Enrolled course
- `student_id` (FK): Enrolling student
- `enrolled_at`: Enrollment timestamp

## Key Features

### 1. Authentication System
- Role-based access control (Student/Instructor)
- Session-based authentication with JWT
- Password hashing with bcryptjs
- Protected routes and API endpoints

### 2. Student Dashboard
- View enrolled courses with details
- Browse assignments with deadlines
- Submit assignments with file uploads
- Read course announcements
- Submit academic requests (grade appeals, withdrawals)
- View profile and student ID

### 3. Instructor Dashboard
- Create and manage courses
- Set course capacity and details
- Create assignments with file uploads
- Post announcements to courses
- View enrolled students
- Manage academic requests

### 4. File Upload System
- Secure file uploads for assignments and course materials
- Organized storage with course/user structure
- Support for multiple file types

### 5. Responsive Design
- Mobile-first approach
- Works on desktop, tablet, and mobile
- Clean, modern UI with consistent design tokens
- Lucide React icons throughout

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Courses
- `GET /api/courses` - List all courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (instructor only)
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course
- `POST /api/courses/:id/enroll` - Enroll in course
- `GET /api/courses/:id/students` - List enrolled students

### Assignments
- `GET /api/assignments` - List assignments
- `GET /api/assignments/:id` - Get assignment details
- `POST /api/assignments` - Create assignment (instructor only)
- `POST /api/assignments/:id/submit` - Submit assignment

### Announcements
- `GET /api/announcements` - List announcements
- `POST /api/announcements` - Create announcement (instructor only)

### Requests
- `GET /api/requests` - List requests
- `POST /api/requests` - Create request (student only)
- `PUT /api/requests/:id` - Update request status (instructor only)

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile

## Running the Project

### Development Mode
```bash
npm run server & cd client && npm run dev
```
- Frontend: http://localhost:5000
- Backend: http://localhost:3001

### Server Only
```bash
npm run server
```

### Client Only
```bash
cd client && npm run dev
```

### Build Production
```bash
cd client && npm run build
```

## Installation & Setup

### Prerequisites
- Node.js installed
- PostgreSQL database (via Replit)

### Initial Setup
1. Install root dependencies: `npm install`
2. Install server dependencies: `npm install` (in server directory)
3. Install client dependencies: `npm install` (in client directory)
4. Database automatically initializes on first server run
5. Create test accounts via registration page

## User Roles & Access

### Student Role
- View enrolled courses
- Submit assignments
- View announcements
- Submit academic requests
- View own grades and profile

### Instructor Role
- Create and manage courses
- Create assignments and announcements
- Manage course enrollment
- View student submissions
- Process academic requests

## Environment Variables

### Server (.env)
```
DATABASE_URL=<PostgreSQL connection string>
PGHOST=<Database host>
PGPORT=<Database port>
PGUSER=<Database user>
PGPASSWORD=<Database password>
PGDATABASE=<Database name>
JWT_SECRET=your-secret-key
SESSION_SECRET=your-session-secret
```

All environment variables are managed via Replit secrets panel.

## Known Issues & Notes
- React Router v7 deprecation warnings present (non-breaking, functionality intact)
- Icon compatibility: Using CreditCard instead of IdCard (lucide-react limitation)
- Browser console 401 errors on initial page load are expected (unauthenticated requests)

## Performance Considerations
- Database queries optimized with indexed fields
- File uploads limited to prevent server overload
- Session-based auth reduces token overhead
- CSS is minified in production builds

## Security Features
- Password hashing with bcryptjs
- Session-based authentication
- Protected API routes with role checks
- CORS properly configured
- File uploads validated

## Future Enhancement Ideas
- Grade posting system
- Real-time notifications
- Email notifications for assignments
- Advanced search and filtering
- Student transcripts
- Department management
- Calendar integration
- Bulk file uploads
- Discussion forums
- Mobile app versions

## Deployment

### To Deploy to Production
1. Click "Publish" in Replit
2. System automatically uses production build configuration
3. Database URL and secrets automatically available in production
4. Frontend builds from Vite optimized bundle

## Testing Accounts

### Student Account
- Email: student@university.edu
- Password: password123

### Instructor Account
- Email: instructor@university.edu
- Password: password123

(Create accounts via registration page for demo)

## Troubleshooting

### Server won't start
- Check DATABASE_URL is set correctly
- Verify PostgreSQL connection
- Check port 3001 is available

### Frontend not loading
- Verify backend is running on port 3001
- Check browser console for errors
- Clear browser cache and refresh

### Database errors
- Server will auto-initialize schema on start
- Check database credentials in environment variables
- Ensure PostgreSQL is running

## Project Completion Status
✅ MVP Features Complete
✅ Database Schema & Initialization
✅ Authentication System
✅ Student Dashboard
✅ Instructor Dashboard
✅ Course Management
✅ Assignment Submission
✅ Announcements System
✅ Academic Requests
✅ File Upload System
✅ Responsive Design
✅ Error Handling
✅ Production Ready

---

**Last Updated:** November 26, 2025
**Version:** 1.0.0 - Complete
**Status:** Ready for Graduation Project Presentation
