# CreditVision - Script de inicializacao da demo local
# Execute com: powershell -ExecutionPolicy Bypass -File "INICIAR-DEMO.ps1"

$root    = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend = Join-Path $root "mock-server"
$frontend= Join-Path $root "frontend"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CreditVision - Iniciando Demo Local  " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERRO] Node.js nao encontrado. Instale em https://nodejs.org" -ForegroundColor Red
    Read-Host "Pressione Enter para sair"
    exit 1
}

Write-Host "[1/2] Iniciando Backend Mock (porta 8080)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "
    `$host.UI.RawUI.WindowTitle = 'CreditVision - Backend Mock :8080';
    Set-Location '$backend';
    Write-Host '** Backend CreditVision iniciando em http://localhost:8080 **' -ForegroundColor Green;
    node server.js
"

Start-Sleep -Seconds 4

# Confirmar backend
try {
    $r = Invoke-WebRequest -Uri "http://localhost:8080/actuator/health" -UseBasicParsing -TimeoutSec 5
    Write-Host "  Backend OK! $($r.Content)" -ForegroundColor Green
} catch {
    Write-Host "  Backend ainda iniciando..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "[2/2] Iniciando Frontend Angular (porta 4200)..." -ForegroundColor Yellow
Write-Host "      (Aguarde ~30 segundos para compilar)" -ForegroundColor Gray

Start-Process powershell -ArgumentList "-NoExit", "-Command", "
    `$host.UI.RawUI.WindowTitle = 'CreditVision - Frontend Angular :4200';
    Set-Location '$frontend';
    Write-Host '** Frontend CreditVision compilando... aguarde **' -ForegroundColor Green;
    npx ng serve --port 4200
"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Servicos iniciados em:" -ForegroundColor Cyan
Write-Host "  Backend:  http://localhost:8080" -ForegroundColor White
Write-Host "  Frontend: http://localhost:4200" -ForegroundColor White
Write-Host ""
Write-Host "  Login: ana.vaz@creditvision.com.br" -ForegroundColor White
Write-Host "  Senha: Creditvision@2026" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Abrindo navegador em 35 segundos..." -ForegroundColor Gray

Start-Sleep -Seconds 35
Start-Process "http://localhost:4200"

Write-Host "Pressione Enter para fechar esta janela." -ForegroundColor Gray
Read-Host
