# Abre la web y la API para verlas desde el celular (misma red Wi-Fi que la PC).
# 1) Busca la IP de la PC en la red  2) Cierra la API y la web si estaban abiertas
# 3) Abre la API y la web en dos ventanas nuevas, escuchando en la red  4) Muestra la direccion
Set-Location $PSScriptRoot
$log = Join-Path $PSScriptRoot "ver-en-celular.log"

# 1) IP de la PC (la del adaptador conectado a internet: Wi-Fi o cable)
$config = Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq "Up" } | Select-Object -First 1
$ip = $config.IPv4Address.IPAddress | Select-Object -First 1
if (-not $ip) {
    "SIN_IP" | Out-File $log -Encoding utf8
    Read-Host "No encontre la IP de la PC. Revisa que estes conectado al Wi-Fi. Pulsa Enter para cerrar"
    exit 1
}
$url = "http://${ip}:3000"
"IP=$ip`nURL=$url" | Out-File $log -Encoding utf8

# 2) Cierra lo que estaba abierto (la API y el servidor de Next.js)
Get-Process -Name "YvjParfum.Api" -ErrorAction SilentlyContinue | Stop-Process -Force
Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
    Where-Object { $_.CommandLine -match "next" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
Start-Sleep -Seconds 2

# 3) Variables que heredan las ventanas nuevas (no se guarda nada en archivos)
$env:Cors__AllowedOrigins__1 = $url                   # la API acepta pedidos de la web en la IP
$env:NEXT_PUBLIC_API_URL     = "http://${ip}:5107"    # la web (y el celular) buscan la API en la IP
$env:NEXT_PUBLIC_SITE_URL    = $url
$env:YVJ_DEV_HOST            = $ip                    # Next.js acepta conexiones desde esa IP

Start-Process -FilePath "cmd.exe" -WorkingDirectory (Join-Path $PSScriptRoot "backend") `
    -ArgumentList '/k title API YVJPARFUM & dotnet run --project src/YvjParfum.Api -- --urls http://0.0.0.0:5107'

Start-Process -FilePath "cmd.exe" -WorkingDirectory (Join-Path $PSScriptRoot "web") `
    -ArgumentList '/k title WEB YVJPARFUM & npm install --no-audit --no-fund && npm run dev -- -H 0.0.0.0'

# 4) Instrucciones
Write-Host ""
Write-Host "==============================================================" -ForegroundColor Cyan
Write-Host "  Abre esta direccion en el navegador de tu celular:" -ForegroundColor Cyan
Write-Host ""
Write-Host "      $url" -ForegroundColor Yellow
Write-Host ""
Write-Host "  - El celular debe estar en el MISMO Wi-Fi que esta PC."
Write-Host "  - Si Windows pregunta si permitir el acceso a la red para"
Write-Host "    'dotnet' o 'Node.js', pulsa PERMITIR (redes privadas)."
Write-Host "  - Espera a que la ventana WEB diga 'Ready' (unos 30 segundos)."
Write-Host "  - Deja abiertas las ventanas API y WEB mientras lo uses."
Write-Host "==============================================================" -ForegroundColor Cyan
Read-Host "Pulsa Enter para cerrar este mensaje"
