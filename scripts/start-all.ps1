param(
    [switch]$NoNewWindows
)

# Script to start all project services in separate PowerShell windows (Windows)
# Usage: .\scripts\start-all.ps1    # opens new windows
#        .\scripts\start-all.ps1 -NoNewWindows  # prints commands to run in current terminal

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

function Start-Window($title, $cwd, $command) {
    if ($NoNewWindows) {
        Write-Host "[$title] cd $cwd; $command" -ForegroundColor Green
        return
    }
    $ps = "-NoExit -Command Set-Location '$cwd'; $command"
    Start-Process -FilePath powershell -ArgumentList $ps -WindowStyle Normal
}

Write-Host "Starting services..." -ForegroundColor Cyan

# 1) Ensure PostgreSQL service is running (common Windows service name patterns)
$pgSvc = Get-Service -Name 'postgresql*' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($pgSvc) {
    if ($pgSvc.Status -ne 'Running') {
        Write-Host "Starting PostgreSQL service '$($pgSvc.Name)'..." -ForegroundColor Yellow
        Start-Service -Name $pgSvc.Name
        Start-Sleep -Seconds 2
    } else {
        Write-Host "PostgreSQL service '$($pgSvc.Name)' already running." -ForegroundColor Green
    }
} else {
    Write-Warning "PostgreSQL service not found. Ensure PostgreSQL is installed and running."
}

# 2) Start Spring Boot backend (from backend/)
$backendDir = Join-Path $root '..\backend' | Resolve-Path -Relative
Start-Window 'Backend' $backendDir 'java -jar target\courseplanner-0.0.1-SNAPSHOT.jar'

# 3) Start Node/Mongo backend
$nodeDir = Join-Path $root '..\node-backend' | Resolve-Path -Relative
Start-Window 'Node Mongo API' $nodeDir 'npm install; npm run dev'

# 4) Start FastAPI gateway (from frontend/fastapi-gateway)
$gatewayDir = Join-Path $root '..\frontend\fastapi-gateway' | Resolve-Path -Relative
# Prefer virtualenv python if present
$venvPython = Join-Path $root '..\.venv\Scripts\python.exe'
if (Test-Path $venvPython) {
    $py = $venvPython
} else {
    $py = 'python'
}
Start-Window 'FastAPI' $gatewayDir "$py -m uvicorn main:app --host 127.0.0.1 --port 8005"

# 5) Start Vite frontend (from frontend/)
$frontendDir = Join-Path $root '..\frontend' | Resolve-Path -Relative
Start-Window 'Frontend' $frontendDir 'npm run dev'

Write-Host "Launched start commands. Check the opened windows for logs." -ForegroundColor Cyan
