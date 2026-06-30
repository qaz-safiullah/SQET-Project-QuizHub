# Start Development Servers Script
# This script starts both the backend and frontend servers concurrently

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  QuizHub - Starting Development Servers" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is running
try {
    $mongoCheck = Get-Process mongod -ErrorAction SilentlyContinue
    if (-not $mongoCheck) {
        Write-Host "[!] MongoDB (mongod) does not appear to be running." -ForegroundColor Yellow
        Write-Host "    Please start MongoDB before continuing." -ForegroundColor Yellow
        Write-Host "    Default URI: mongodb://localhost:27017/quiz-app" -ForegroundColor Yellow
        Write-Host ""
    } else {
        Write-Host "[OK] MongoDB is running" -ForegroundColor Green
    }
} catch {
    Write-Host "[!] Could not verify MongoDB status" -ForegroundColor Yellow
}

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "[...] Installing root dependencies..." -ForegroundColor Yellow
    npm install
}
if (-not (Test-Path "server/node_modules")) {
    Write-Host "[...] Installing server dependencies..." -ForegroundColor Yellow
    npm install --prefix server
}
if (-not (Test-Path "client/node_modules")) {
    Write-Host "[...] Installing client dependencies..." -ForegroundColor Yellow
    npm install --prefix client
}

Write-Host ""
Write-Host "Starting servers..." -ForegroundColor Green
Write-Host "  Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""

# Start both servers
npm run dev
