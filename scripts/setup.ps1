Write-Host "=== Game of Python - Local Setup ===" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Node.js 20+ was not found in PATH." -ForegroundColor Yellow
    Write-Host "Install Node.js LTS from https://nodejs.org or via: winget install OpenJS.NodeJS.LTS" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Created .env from .env.example. Update DATABASE_URL and NEXTAUTH_SECRET before seeding." -ForegroundColor Green
}

Write-Host "Installing npm dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Generating Prisma Client..." -ForegroundColor Cyan
npm run db:generate
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Running typecheck & unit tests..." -ForegroundColor Cyan
npm run typecheck
npm test

Write-Host "Next steps:" -ForegroundColor Green
Write-Host "  1. Ensure PostgreSQL is running and DATABASE_URL is set in .env"
Write-Host "  2. Run: npm run db:push && npm run db:seed"
Write-Host "  3. Start app: npm run dev"
