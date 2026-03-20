@echo off
chcp 65001 >nul
setlocal EnableExtensions

cd /d "%~dp0" || exit /b 1

echo.
echo === Repair Service — локальний dev-сервер ===
echo Каталог: %CD%
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ПОМИЛКА] Node.js не знайдено. Встановіть Node.js LTS і повторіть.
  pause
  exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
  echo [ПОМИЛКА] npm не знайдено.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Залежності не встановлені. Виконується npm install...
  call npm install
  if errorlevel 1 (
    echo [ПОМИЛКА] npm install завершився з помилкою.
    pause
    exit /b 1
  )
  echo.
)

echo Запуск Next.js (npm run dev)...
echo Відкрийте в браузері: http://localhost:3000
echo Для зупинки: Ctrl+C
echo.
echo Примітка: MongoDB має бути доступна за URI з .env або за замовчуванням mongodb://localhost:27017/repair_service
echo.

call npm run dev
set EXITCODE=%ERRORLEVEL%

echo.
if not "%EXITCODE%"=="0" (
  echo [ПОМИЛКА] Процес завершився з кодом %EXITCODE%.
) else (
  echo Процес завершено.
)
pause
exit /b %EXITCODE%
