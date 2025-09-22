@echo off
echo Starting URINALYSIS Application...
echo.

REM Start Backend API (Unified with both MRI and IoT models)
echo Starting Unified Backend API...
start "Backend API" cmd /k "cd /d c:\Users\ragha\Downloads\URINALYSIS\backend && python main.py"

REM Wait a moment for backend to start
timeout /t 5 /nobreak >nul

REM Start Frontend
echo Starting Frontend...
start "Frontend" cmd /k "cd /d c:\Users\ragha\Downloads\URINALYSIS\FE && npm run dev"

echo.
echo All services started!
echo Unified Backend API: http://localhost:8000
echo - MRI Predictions: http://localhost:8000/api/v1/predict/mri
echo - IoT Predictions: http://localhost:8000/api/v1/predict/iot
echo - Health Check: http://localhost:8000/health
echo Frontend: http://localhost:5175
echo.
echo Streamlit dependency removed - all models now integrated in FastAPI backend
echo.
pause
