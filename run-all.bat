@echo off
echo ==========================================
echo Starting CCJ Portal: API, Admin, and Main
echo ==========================================

start "CCJ API" call start-api.bat
start "CCJ Admin" call start-admin.bat
start "CCJ Main" call start-main.bat

echo.
echo All services have been launched in separate terminal windows.
pause
