@echo off
cd /d "%~dp0"
title Sayan Gateway Manager

:MENU
cls
echo =====================================================================
echo                 SAYAN GATEWAY MANAGER v2.0 (EN)
echo =====================================================================
echo Working Directory: %CD%
echo.
echo   [1] Install ^& Start (Dependencies + Build + PM2 Port 5000)
echo   [2] GitHub Update (Auto-Backup + Pull + Rebuild)
echo   [3] Uninstall Service (Auto-Backup + Stop PM2)
echo   [4] Manual Backup (Configs ^& Storage)
echo   [5] Restore Backup (Latest Safe Backup)
echo   [6] Restart Service ^& Fix Ping / DNS
echo   [7] Setup Windows Auto-Start
echo   [8] Exit
echo.
echo =====================================================================

set choice=
set /p choice=Select an option (1-8): 

if "%choice%"=="1" goto INST
if "%choice%"=="2" goto UPD
if "%choice%"=="3" goto UNINST
if "%choice%"=="4" goto BK
if "%choice%"=="5" goto REST
if "%choice%"=="6" goto RESTAR
if "%choice%"=="7" goto AUTO
if "%choice%"=="8" goto FIN

echo Invalid option. Please try again.
timeout /t 2 >nul
goto MENU

:INST
cls
echo === INSTALLING SAYAN GATEWAY ===
node scripts/manager_cli.cjs install
echo.
pause
goto MENU

:UPD
cls
echo === UPDATING FROM GITHUB ===
set /p repourl=Enter Git URL (leave blank for default): 
node scripts/manager_cli.cjs update "%repourl%"
echo.
pause
goto MENU

:UNINST
cls
echo === UNINSTALLING SERVICE ===
node scripts/manager_cli.cjs uninstall
echo.
pause
goto MENU

:BK
cls
echo === CREATING BACKUP ===
node scripts/manager_cli.cjs backup
echo.
pause
goto MENU

:REST
cls
echo === RESTORING BACKUP ===
node scripts/manager_cli.cjs restore
echo.
pause
goto MENU

:RESTAR
cls
echo === RESTARTING ^& OPTIMIZING PING ===
node scripts/manager_cli.cjs restart
echo.
pause
goto MENU

:AUTO
cls
echo === SETTING UP AUTO-START ===
node scripts/manager_cli.cjs autostart
echo.
pause
goto MENU

:FIN
echo Exiting Manager.
exit /b 0
