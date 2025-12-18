@echo off
echo ====================================
echo RAB EYA PHARMACY - WINDOWS BUILDER
echo ====================================
echo.

echo Installing dependencies...
npm install

echo.
echo Building web application...
npm run build

echo.
echo Building Windows executable...
npm run electron:build:win

echo.
echo Build complete!
echo -----------------
echo Check the 'electron-dist' folder for:
echo - Rabeya Pharma Management-Setup-1.0.0.exe (NSIS installer)
echo - Rabeya Pharma Management-Installer-1.0.0.msi (MSI installer)
echo.

pause
