@echo off
echo ========================================
echo MERN Notes App - Backend Setup
echo ========================================
echo.

cd backend

echo Installing backend dependencies...
call npm install

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Backend installation failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Backend setup complete!
echo ========================================
echo.
pause
