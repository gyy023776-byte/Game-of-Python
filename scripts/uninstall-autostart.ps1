$startupVbs = Join-Path ([Environment]::GetFolderPath("Startup")) "GameOfPython.vbs"
Remove-Item -Path $startupVbs -Force -ErrorAction SilentlyContinue
Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
}
Write-Host "Removed GameOfPython Startup launcher and stopped port 3000." -ForegroundColor Green
