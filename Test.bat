@echo off
cd /d "%~dp0"
node test\smoke.cjs && node test\verify.cjs
pause
