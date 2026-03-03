# MERN College Notes Sharing - Complete Project

A modern full-stack MERN (MongoDB, Express, React, Node.js) application for college notes sharing between teachers and students.

## 🎯 Project Overview

This is a **complete rewrite** of the original Node.js + SQLite + Vanilla JS application using the MERN stack, while **preserving the exact same authentication logic and user experience**.

## 📁 Project Structure

```
mern-notes-app/
├── backend/                 # Node.js + Express + MongoDB API
│   ├── config/
│   │   └── db.js           # MongoDB connection
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Auth & upload middleware
│   ├── uploads/            # Uploaded files
│   ├── server.js           # Main server
│   ├── package.json
│   └── .env
│
└── frontend/               # React application
    ├── public/
    ├── src/
    │   ├── components/     # React components
    │   ├── context/        # Auth context
    │   ├── services/       # API service layer
    │   ├── App.js
    │   └── index.js
    ├── package.json
    └── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v14+)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Backend Setup

```bash
cd backend
npm install
```

**Configure MongoDB:**
- Edit `.env` file
- Set `MONGODB_URI` to your MongoDB connection string
- Default: `mongodb://localhost:27017/college-notes`

**Start Backend:**
```bash
npm run dev      # Development with nodemon
# OR
npm start        # Production
```

Backend runs on: `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

## ✨ Features

### Authentication (Same as Original)
- ✅ bcrypt password hashing
- ✅ Session-based authentication
- ✅ Role-based access control (teacher, student, admin)
- ✅ Blocked user checking
- ✅ Auto admin promotion for 'admin' username

### For Teachers
- 📤 Upload PDF notes with audio explanations
- 📊 View uploaded notes with statistics
- ➕ Add new subjects
- 🔔 Automatic student notifications

### For Students
- 🔍 Search and filter notes
- 📥 Download PDFs
- 🎵 Listen to audio explanations
- 📱 Responsive design

### Technical Features
- MongoDB with Mongoose ODM
- React with Hooks and Context API
- React Router for navigation
- Axios for API calls
- File upload (PDFs + audio)
- Audio streaming with range support

## 🔐 Default Departments

- Computer Science
- Computer Application

## 📝 API Endpoints

### Authentication
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/user` - Get current user

### Departments & Subjects
- `GET /api/departments` - Get all departments
- `GET /api/subjects` - Get subjects
- `POST /api/subjects` - Add subject (teachers only)

### Notes
- `POST /api/notes/upload` - Upload note
- `GET /api/notes` - Get all notes (with filters)
- `GET /api/notes/:id` - Get single note
- `GET /api/notes/:id/preview` - Preview PDF
- `GET /api/notes/:id/download` - Download PDF
- `GET /api/notes/:id/audio` - Stream audio

## 🔧 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/college-notes
SESSION_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3000
```

### Frontend
- Proxy configured to `http://localhost:5000` in package.json

## 🎨 Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router, Axios |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose |
| **Authentication** | bcryptjs, express-session, connect-mongo |
| **File Upload** | Multer |
| **Styling** | CSS3 (migrated from original) |

## 📊 Database Schema

### Collections
- `users` - User accounts
- `departments` - Academic departments
- `subjects` - Course subjects
- `notes` - Uploaded notes with metadata
- `notifications` - User notifications
- `announcements` - System announcements
- `notedownloads` - Download tracking
- `noteviews` - View tracking

## 🧪 Testing

**Backend:**
```bash
cd backend
curl http://localhost:5000/api/health
```

**Frontend:**
- Open `http://localhost:3000`
- Login with your credentials
- Test note upload/download

## 🔄 Migration from Original Project

This MERN version maintains:
- ✅ Same authentication flow
- ✅ Same API endpoints
- ✅ Same user roles and permissions
- ✅ Same file upload logic
- ✅ Same UI/UX design
- ✅ Same features and functionality

**Key Differences:**
- SQLite → MongoDB
- Vanilla JS → React
- Server-rendered pages → Single Page Application
- Direct file serving → API-based architecture

## 📚 Documentation

- Backend README: `backend/README.md`
- API Documentation: See backend routes
- Component Documentation: See React component files

## 🛠️ Development

**Backend (with auto-reload):**
```bash
cd backend
npm run dev
```

**Frontend (with hot reload):**
```bash
cd frontend
npm start
```

## 🚀 Production Deployment

1. **Build Frontend:**
   ```bash
   cd frontend
   npm run build
   ```

2. **Serve Frontend from Backend:**
   - Copy `frontend/build` to `backend/public`
   - Add static serving in `server.js`

3. **Environment:**
   - Set `NODE_ENV=production`
   - Use MongoDB Atlas for database
   - Configure proper session secrets
   - Enable HTTPS/SSL

## 📄 License

MIT License

## 🎉 Credits

Migrated from original Node.js + SQLite + Vanilla JS project to MERN stack while preserving all functionality and authentication logic.

---

**Happy Learning! 📚✨**
