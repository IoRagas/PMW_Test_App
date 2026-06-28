@echo off
echo ===================================================
echo   Starting React Frontend Development Server
echo   Binds to 0.0.0.0:5173 (Accessible via Local IP)
echo ===================================================
echo.
cd frontend
echo Checking npm packages...
if not exist node_modules (
    echo node_modules folder not found, running npm install...
    npm install
)
echo.
echo Launching React dev server (supporting external devices)...
npm run dev -- --host
pause
