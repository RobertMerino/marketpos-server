@echo off
title TITO BURGER - MarketPOS
cd /d "%~dp0"
python server.py
if errorlevel 1 (
  echo.
  echo No se pudo iniciar. Revisa que Python este instalado y ejecuta:  pip install -r requirements.txt
)
pause
