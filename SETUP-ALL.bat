@echo off
echo ========================================
echo MERN Notes App - Complete Setup
echo ========================================
echo.
echo This will install all dependencies for both backend and frontend.
echo This may take a few minutes...
echo.
pause

echo.
echo [1/2] Installing Backend Dependencies...
echo ========================================
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Backend installation failed!
    pause
    exit /b 1
)

echo.
echo [2/2] Installing Frontend Dependencies...
echo ========================================
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Frontend installation failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo SUCCESS! All dependencies installed!
echo ========================================
echo.
echo Next steps:
echo 1. Make sure MongoDB is running
echo 2. Double-click "3-start-backend.bat" to start backend
echo 3. Double-click "4-start-frontend.bat" to start frontend
echo 4. Open http://localhost:3000 in your browser
echo.
pause
