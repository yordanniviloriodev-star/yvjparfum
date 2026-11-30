@echo off
rem Doble clic: crea la migracion si cambiaste el modelo y arranca la API (no borra datos).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0actualizar-base.ps1"
