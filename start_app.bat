@echo off
echo Starting PaperCoder-X...

start "Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload"
start "Frontend" cmd /k "cd frontend && npm run dev"

echo servers started!
pause
