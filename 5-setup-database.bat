@echo off
echo ========================================
echo MERN Notes App - Database Setup
echo ========================================
echo.
echo This will create:
echo   - Default departments (CS, CA)
echo   - Admin user (admin/admin123)
echo   - Sample teacher (teacher/teacher123)
echo   - Sample student (student/student123)
echo.
echo Make sure MongoDB is running!
echo.
pause

cd backend
call node setup-database.js

echo.
pause
