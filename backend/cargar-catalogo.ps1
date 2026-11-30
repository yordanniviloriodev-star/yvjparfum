# Carga el catalogo real de YVJPARFUM en la base de datos local (solo desarrollo).
# 1) Detiene la API si esta corriendo  2) Crea la migracion CatalogoReal (si no existe)
# 3) Borra y recrea la base de datos   4) Arranca la API (aplica migraciones y carga los 375 perfumes)
# Todo lo que pasa queda guardado en cargar-catalogo.log
Set-Location $PSScriptRoot
$log = Join-Path $PSScriptRoot "cargar-catalogo.log"
"=== $(Get-Date) ===" | Out-File $log -Encoding utf8

function Paso($titulo) { Write-Host "`n>>> $titulo" -ForegroundColor Cyan; ">>> $titulo" | Out-File $log -Append -Encoding utf8 }
function Ejecutar([string[]]$argumentos) {
    & dotnet @argumentos 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath $log -Append | Out-Host
    return $LASTEXITCODE
}
$proyectos = @("--project", "src/YvjParfum.Infrastructure", "--startup-project", "src/YvjParfum.Api")

Paso "Deteniendo la API si esta abierta"
Get-Process -Name "YvjParfum.Api" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

$migracion = Get-ChildItem "src/YvjParfum.Infrastructure/Persistence/Migrations" -Filter "*_CatalogoReal.cs" -ErrorAction SilentlyContinue
if (-not $migracion) {
    Paso "Creando la migracion CatalogoReal"
    $code = Ejecutar (@("ef", "migrations", "add", "CatalogoReal") + $proyectos + @("--output-dir", "Persistence/Migrations"))
    if ($code -ne 0) { "FALLO: migracion ($code)" | Out-File $log -Append; Read-Host "Fallo la migracion. Pulsa Enter para cerrar"; exit 1 }
} else { Paso "La migracion CatalogoReal ya existe" }

Paso "Borrando la base de datos de prueba"
$code = Ejecutar (@("ef", "database", "drop", "-f") + $proyectos)
if ($code -ne 0) { "FALLO: drop ($code)" | Out-File $log -Append; Read-Host "No se pudo borrar la base de datos (esta encendido Docker?). Pulsa Enter para cerrar"; exit 1 }

Paso "Arrancando la API (carga el catalogo). Deja esta ventana abierta."
$code = Ejecutar @("run", "--project", "src/YvjParfum.Api")
"FIN: la API se detuvo ($code)" | Out-File $log -Append
Read-Host "La API se detuvo. Pulsa Enter para cerrar"
