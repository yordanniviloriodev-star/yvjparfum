# Reinicia la API de YVJPARFUM sin tocar la base de datos.
# Cierra la API si ya estaba abierta y la vuelve a arrancar (compila los cambios nuevos).
Set-Location $PSScriptRoot
$log = Join-Path $PSScriptRoot "iniciar-api.log"
Write-Host ">>> Deteniendo la API si esta abierta" -ForegroundColor Cyan
Get-Process -Name "YvjParfum.Api" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2
Write-Host ">>> Arrancando la API. Deja esta ventana abierta." -ForegroundColor Cyan
& dotnet run --project src/YvjParfum.Api 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath $log | Out-Host
Read-Host "La API se detuvo. Pulsa Enter para cerrar"
