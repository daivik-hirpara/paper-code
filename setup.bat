@echo off
echo ===================================
echo Paper2Code Studio Setup
echo ===================================

echo [1/2] Setting up Backend...
cd backend
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
cd ..

echo.
echo [2/2] Setting up Frontend...
cd frontend
call npm install
cd ..

echo.
echo Setup Complete! 
echo You can now run 'start_app.bat'
pause
