@echo off
setlocal
cd /d "%~dp0"
echo [CoupleToon Studio] install...
set PY=python
where py >nul 2>nul && set PY=py -3
%PY% --version >nul 2>nul
if errorlevel 1 (
  echo Python 3.10+ is required. Install it from https://www.python.org/downloads/ ^(check "Add python.exe to PATH"^) and run install.bat again.
  pause
  exit /b 1
)
if not exist ".venv\Scripts\python.exe" %PY% -m venv .venv
".venv\Scripts\python.exe" -m pip install --upgrade pip
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 (
  echo Package install failed. Check the internet connection and try again.
  pause
  exit /b 1
)
".venv\Scripts\python.exe" -m app.check_env
powershell -NoProfile -ExecutionPolicy Bypass -File "tools\make_shortcut.ps1"
echo.
echo Done. Double-click "CoupleToon Studio" on the Desktop ^(or run.bat^).
pause
