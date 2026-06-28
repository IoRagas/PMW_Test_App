@echo off
echo ===================================================
echo   Flask To-Do API Verification Tool
echo ===================================================
echo.
echo [1] Hitting GET /api/todos (Fetch all tasks)...
curl.exe -i http://localhost:5000/api/todos
echo.
echo ---------------------------------------------------
echo [2] Hitting POST /api/todos (Create new task)...
curl.exe -i -X POST -H "Content-Type: application/json" -d "{\"task\":\"Verify APIs via mock curl execution\"}" http://localhost:5000/api/todos
echo.
echo ---------------------------------------------------
echo [3] Hitting GET /api/todos again (Check task was created)...
curl.exe -i http://localhost:5000/api/todos
echo.
echo ---------------------------------------------------
echo [4] Hitting PUT /api/todos/4 (Toggle completion of item 4)...
curl.exe -i -X PUT http://localhost:5000/api/todos/4
echo.
echo ---------------------------------------------------
echo [5] Hitting DELETE /api/todos/4 (Delete item 4)...
curl.exe -i -X DELETE http://localhost:5000/api/todos/4
echo.
echo ===================================================
echo Verification completed. Press any key to exit.
pause
