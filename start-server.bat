@echo off
rem Widget Garage: startet den lokalen Server und oeffnet die Seite im Browser.
cd /d "%~dp0"
if not exist node_modules call npm install
start "" http://localhost:8766/mockup/editor2/
npm run dev
pause
