# Aplica cambios del modelo a la base de datos SIN borrar datos y arranca la API.
# 1) Detiene la API  2) Si el codigo tiene cambios de modelo, crea una migracion nueva
# 3) Arranca la API (en Development aplica las migraciones pendientes al iniciar)
Set-Location $PSScriptRoot
$log = Join-Path $PSScriptRoot "actualizar-base.log"
"=== $(Get-Date) ===" | Out-File $log -Encoding utf8
$proyectos = @("--project", "src/YvjParfum.Infrastructure", "--startup-project", "src/YvjParfum.Api")

function Paso($t) { Write-Host "`n>>> $t" -ForegroundColor Cyan; ">>> $t" | Out-File $log -Append -Encoding utf8 }
function Ejecutar([string[]]$a) { & dotnet @a 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath $log -Append | Out-Host; $LASTEXITCODE }

Paso "Deteniendo la API si esta abierta"
Get-Process -Name "YvjParfum.Api" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

Paso "Revisando si hay cambios en el modelo"
$code = Ejecutar (@("ef", "migrations", "has-pending-model-changes") + $proyectos)
if ($code -ne 0) {
    $nombre = "Actualizacion_" + (Get-Date -Format "yyyyMMdd_HHmm")
    Paso "Creando la migracion $nombre"
    $code = Ejecutar (@("ef", "migrations", "add", $nombre) + $proyectos + @("--output-dir", "Persistence/Migrations"))
    if ($code -ne 0) { "FALLO: migracion" | Out-File $log -Append; Read-Host "Fallo la migracion. Pulsa Enter para cerrar"; exit 1 }
} else { Paso "No hay cambios de modelo" }

Paso "Arrancando la API (aplica las migraciones). Deja esta ventana abierta."
Ejecutar @("run", "--project", "src/YvjParfum.Api") | Out-Null
Read-Host "La API se detuvo. Pulsa Enter para cerrar"
