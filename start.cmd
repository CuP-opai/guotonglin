@echo off
cd /d "%~dp0"
if not exist runtime mkdir runtime
set "TEMP=%CD%\runtime"
set "TMP=%TEMP%"
set "npm_config_cache=%CD%\runtime\npm-cache"
node node_modules\vite\bin\vite.js --open
pause
