$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$mlDir = Join-Path $projectRoot "ml-service"
$backendDir = Join-Path $projectRoot "backend"
$frontendDir = Join-Path $projectRoot "frontend"

function Start-ServiceWindow {
    param(
        [string]$Title,
        [string]$WorkDir,
        [string]$Command
    )

    $encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes(@"
`$Host.UI.RawUI.WindowTitle = '$Title'
Set-Location '$WorkDir'
$Command
"@))

    Start-Process powershell -ArgumentList "-NoExit", "-EncodedCommand", $encoded
}

Write-Host "Starting ML API, Backend, and Frontend..." -ForegroundColor Cyan

Start-ServiceWindow `
    -Title "ML API :8000" `
    -WorkDir $mlDir `
    -Command "python app.py"

Start-ServiceWindow `
    -Title "Backend :8080" `
    -WorkDir $backendDir `
    -Command '$env:DB_USERNAME="root"; $env:DB_PASSWORD="Rohit@123"; mvn spring-boot:run'

Start-ServiceWindow `
    -Title "Frontend :5173" `
    -WorkDir $frontendDir `
    -Command "npm run dev -- --host 127.0.0.1 --port 5173"

Write-Host "All services launched in separate windows." -ForegroundColor Green
Write-Host "Frontend: http://127.0.0.1:5173" -ForegroundColor Yellow
Write-Host "Backend:  http://127.0.0.1:8080" -ForegroundColor Yellow
Write-Host "ML API:   http://127.0.0.1:8000/docs" -ForegroundColor Yellow
