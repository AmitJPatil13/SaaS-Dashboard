@echo off
echo 🚀 Setting up Contract Management SaaS...
echo.

echo Step 1: Setting up Backend...
cd backend

echo Creating virtual environment...
python -m venv venv

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing Python dependencies...
pip install -r requirements.txt

echo Testing database connection...
python test_db_connection.py

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Database connection failed! Please check your .env file.
    pause
    exit /b 1
)

echo Running database migrations...
alembic upgrade head

echo Starting backend server...
start "Backend Server" cmd /k "venv\Scripts\activate && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

cd ..

echo.
echo Step 2: Setting up Frontend...
cd frontend

echo Installing Node.js dependencies...
npm install

echo Starting frontend development server...
start "Frontend Server" cmd /k "npm run dev"

cd ..

echo.
echo ✅ Setup complete!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend API: http://localhost:8000
echo 📚 API Docs: http://localhost:8000/docs
echo.
echo Press any key to continue...
pause
