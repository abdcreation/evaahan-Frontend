# Opens the database, the API and the web app, each in its own window.
$backend = 'C:\Users\USER\Downloads\evaahan-backend\evaahan-backend'
$web = $PSScriptRoot

Start-Process powershell -ArgumentList '-NoExit', '-Command', "cd '$backend'; npm run dev:db"
Write-Host 'Starting the database...'
Start-Sleep -Seconds 12
Start-Process powershell -ArgumentList '-NoExit', '-Command', "cd '$backend'; npm run dev"
Start-Sleep -Seconds 8
Start-Process powershell -ArgumentList '-NoExit', '-Command', "cd '$web'; npm run dev"
Write-Host 'Open http://localhost:5173 (API: http://localhost:3000/api/health)'
