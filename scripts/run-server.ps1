Set-Location -Path (Split-Path -Parent $PSScriptRoot)
$logFile = Join-Path (Get-Location).Path ".next-server.log"
$nodeExe = if (Test-Path "C:\Program Files\nodejs\node.exe") { "C:\Program Files\nodejs\node.exe" } else { "node" }
& $nodeExe "node_modules\next\dist\bin\next" "start" "-p" "3000" *>> $logFile
