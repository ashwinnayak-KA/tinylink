# PowerShell script to start dev server with correct environment
# This ensures the system DATABASE_URL doesn't interfere

Write-Host "Removing system DATABASE_URL if it exists..." -ForegroundColor Yellow
Remove-Item Env:\DATABASE_URL -ErrorAction SilentlyContinue

Write-Host "Checking .env file..." -ForegroundColor Yellow
if (Test-Path .env) {
    Write-Host "✅ .env file found" -ForegroundColor Green
    $dbUrl = Get-Content .env | Select-String "DATABASE_URL"
    if ($dbUrl) {
        Write-Host "✅ DATABASE_URL found in .env" -ForegroundColor Green
    } else {
        Write-Host "❌ DATABASE_URL not found in .env" -ForegroundColor Red
    }
} else {
    Write-Host "❌ .env file not found!" -ForegroundColor Red
    exit 1
}

Write-Host "`nStarting development server..." -ForegroundColor Cyan
npm run dev

