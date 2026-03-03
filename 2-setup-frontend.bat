@echo off
echo ========================================
echo MERN Notes App - Frontend Setup
echo ========================================
echo.

cd frontend

echo Installing frontend dependencies...
call npm install

if %errorlevel% neq 0 (
    echo.
    echo ERROR: Frontend installation failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Frontend setup complete!
echo ========================================
echo.
pause
