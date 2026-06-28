@echo off
echo ===================================================
echo   Starting Flask Backend Server
echo   Binds to 0.0.0.0:5000 (Accessible via Local IP)
echo ===================================================
echo.
cd backend
echo Checking / Installing Python Dependencies...
pip install -r requirements.txt
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Some dependencies failed to install. Continuing...
)
echo.
echo Launching server...
python app_flask.py
pause
