# 🚀 MERN College Notes - Quick Start Guide

## ⚡ Super Quick Setup (3 Steps)

### Step 1: Install MongoDB

**Option A - Local MongoDB (Recommended for Development):**
1. Download MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Install with default settings
3. MongoDB will start automatically

**Option B - MongoDB Atlas (Cloud - Free):**
1. Go to https://www.mongodb.com/atlas
2. Create free account and cluster
3. Get connection string
4. Update `backend\.env` file:
   ```
   MONGODB_URI=your-atlas-connection-string-here
   ```

### Step 2: Install Dependencies

**Double-click:** `SETUP-ALL.bat`

This will install all required packages for both backend and frontend.
⏱️ Takes about 2-3 minutes.

### Step 3: Setup Database

**Double-click:** `5-setup-database.bat`

This creates:
- ✅ Default departments (Computer Science, Computer Application)
- ✅ Admin user: `admin` / `admin123`
- ✅ Teacher user: `teacher` / `teacher123`  
- ✅ Student user: `student` / `student123`

---

## 🎯 Running the Application

### Start Backend Server
**Double-click:** `3-start-backend.bat`
- Backend runs on: http://localhost:5000
- Keep this window open

### Start Frontend (In New Window)
**Double-click:** `4-start-frontend.bat`
- Frontend runs on: http://localhost:3000
- Browser will open automatically

### Login
Open: http://localhost:3000

**Test Accounts:**
- Admin: `admin` / `admin123`
- Teacher: `teacher` / `teacher123`
- Student: `student` / `student123`

---

## 📁 File Structure

```
mern-notes-app/
├── SETUP-ALL.bat              ⬅️ Run this first
├── 5-setup-database.bat       ⬅️ Run this second
├── 3-start-backend.bat        ⬅️ Start backend
├── 4-start-frontend.bat       ⬅️ Start frontend
├── backend/                   (Node.js + Express + MongoDB)
└── frontend/                  (React)
```

---

## 🐛 Troubleshooting

### "MongoDB connection failed"
- ✅ Make sure MongoDB is running
- ✅ Check connection string in `backend\.env`
- ✅ For Atlas: Check internet connection

### "Port 5000 already in use"
- ✅ Close other applications using port 5000
- ✅ Or change PORT in `backend\.env`

### "Port 3000 already in use"
- ✅ Close other React apps
- ✅ Or press 'Y' when asked to use different port

### Dependencies installation failed
- ✅ Make sure you have Node.js installed
- ✅ Check internet connection
- ✅ Try running `SETUP-ALL.bat` again

---

## ✨ Features

### For Teachers
- 📤 Upload PDF notes with audio explanations
- 📊 View upload statistics
- ➕ Add new subjects

### For Students
- 🔍 Search and filter notes
- 📥 Download PDFs
- 🎵 Listen to audio explanations

### For Admin
- 👥 Manage users
- 📚 View all notes
- 📢 Create announcements

---

## 🔐 Security Note

**Change default passwords in production!**

The sample users are for testing only. In production:
1. Delete sample users
2. Create proper admin account
3. Use strong passwords
4. Enable HTTPS

---

## 📚 Full Documentation

See [README.md](README.md) for complete documentation.

---

**Need Help?** Check the walkthrough document or README.md for detailed information.
