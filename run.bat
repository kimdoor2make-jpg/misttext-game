@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" call install.bat
title CoupleToon Studio
".venv\Scripts\python.exe" -m app.server
if errorlevel 1 pause
