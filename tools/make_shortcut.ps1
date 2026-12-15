# Creates a Desktop shortcut for CoupleToon Studio (no admin rights needed).
$root = Split-Path -Parent $PSScriptRoot
$desktop = [Environment]::GetFolderPath("Desktop")
$ws = New-Object -ComObject WScript.Shell
$lnk = $ws.CreateShortcut((Join-Path $desktop "CoupleToon Studio.lnk"))
$lnk.TargetPath = Join-Path $root "run.bat"
$lnk.WorkingDirectory = $root
$lnk.IconLocation = Join-Path $root "web\icon.ico"
$lnk.WindowStyle = 7
$lnk.Description = "CoupleToon Studio"
$lnk.Save()
Write-Host "Shortcut created:" (Join-Path $desktop "CoupleToon Studio.lnk")
