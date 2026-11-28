@echo off
set "URL=http://localhost/pemweb-obe/"
if not "%~1"=="" set "URL=%~1"
if not exist "%~dp0audit" mkdir "%~dp0audit"

lighthouse "%URL%" --output html --output-path "%~dp0audit\lighthouse.html" --quiet --chrome-flags="--headless"
if errorlevel 1 exit /b %errorlevel%