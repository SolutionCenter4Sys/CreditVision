# CreditVision - Inicializacao do stack JAVA real (Spring Boot + PostgreSQL + Angular)
# Execute com: powershell -ExecutionPolicy Bypass -File "INICIAR-JAVA.ps1"
#
# Sobe:
#   - PostgreSQL 16 (cluster do projeto em backend\data\pgdata, porta 5433)
#   - Backend Spring Boot / Java 21 (porta 8080)
#   - Frontend Angular 17 (porta 4200)

$ErrorActionPreference = "Stop"

$root     = Split-Path -Parent $MyInvocation.MyCommand.Path
$backend  = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"
$pgdata   = Join-Path $backend "data\pgdata"
$pglog    = Join-Path $backend "data\pg.log"

# --- Caminhos das ferramentas (ajuste aqui se mudar de maquina) ---
$JAVA_HOME = "C:\Program Files\Eclipse Adoptium\jdk-21.0.11.10-hotspot"
$PGBIN     = "C:\Program Files\PostgreSQL\16\bin"
$PGPORT    = 5433
$DB_NAME   = "creditvision_db"

function Test-PortInUse([int]$port) {
    [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CreditVision - Stack JAVA (Spring Boot)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# --- Validacoes basicas ---
if (-not (Test-Path $JAVA_HOME)) { Write-Host "[ERRO] JDK 21 nao encontrado em: $JAVA_HOME" -ForegroundColor Red; Read-Host "Enter para sair"; exit 1 }
if (-not (Test-Path $PGBIN))     { Write-Host "[ERRO] PostgreSQL nao encontrado em: $PGBIN" -ForegroundColor Red; Read-Host "Enter para sair"; exit 1 }
if (-not (Test-Path $pgdata))    { Write-Host "[ERRO] Cluster do projeto nao existe em: $pgdata" -ForegroundColor Red; Read-Host "Enter para sair"; exit 1 }

$env:JAVA_HOME = $JAVA_HOME
$env:Path      = "$JAVA_HOME\bin;$PGBIN;$env:Path"

# --- [1/4] PostgreSQL (porta 5433) ---
Write-Host "[1/4] PostgreSQL (porta $PGPORT)..." -ForegroundColor Yellow
if (Test-PortInUse $PGPORT) {
    Write-Host "      Ja esta rodando. OK." -ForegroundColor Green
} else {
    pg_ctl -D "$pgdata" -o "-p $PGPORT" -l "$pglog" start | Out-Null
    Start-Sleep -Seconds 4
    if (Test-PortInUse $PGPORT) { Write-Host "      Iniciado. OK." -ForegroundColor Green }
    else { Write-Host "      [ERRO] Nao subiu. Veja o log: $pglog" -ForegroundColor Red; Read-Host "Enter para sair"; exit 1 }
}

# --- [2/4] Localizar o JAR do backend ---
Write-Host "[2/4] Backend Java (porta 8080)..." -ForegroundColor Yellow
$jar = (Get-ChildItem "$backend\target\*.jar" -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -notmatch "sources|original" } |
        Select-Object -First 1).FullName

if (-not $jar) {
    Write-Host "      JAR nao encontrado. Compilando com Maven..." -ForegroundColor Gray
    $mvn = (Get-ChildItem "C:\Users\$env:USERNAME\tools" -Recurse -Filter "mvn.cmd" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
    if (-not $mvn) { Write-Host "      [ERRO] Maven nao encontrado e nao ha JAR compilado." -ForegroundColor Red; Read-Host "Enter para sair"; exit 1 }
    Push-Location $backend
    & $mvn clean package -DskipTests -q
    Pop-Location
    $jar = (Get-ChildItem "$backend\target\*.jar" | Where-Object { $_.Name -notmatch "sources|original" } | Select-Object -First 1).FullName
}

if (Test-PortInUse 8080) {
    Write-Host "      Porta 8080 ja ocupada. Pulando (backend talvez ja rodando)." -ForegroundColor Gray
} else {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "
        `$host.UI.RawUI.WindowTitle = 'CreditVision - Backend Java :8080';
        `$env:JAVA_HOME = '$JAVA_HOME';
        `$env:Path = '$JAVA_HOME\bin;' + `$env:Path;
        Write-Host '** Backend Spring Boot iniciando em http://localhost:8080 **' -ForegroundColor Green;
        java -jar '$jar' --spring.datasource.url='jdbc:postgresql://127.0.0.1:$PGPORT/$DB_NAME' --spring.datasource.username=postgres --spring.datasource.password=postgres --server.port=8080
    "
    Write-Host "      Backend iniciando em janela separada (aguarde ~30s)..." -ForegroundColor Green
}

# --- [3/4] Aguardar health do backend ---
Write-Host "[3/4] Aguardando backend ficar UP..." -ForegroundColor Yellow
$up = $false
for ($i = 0; $i -lt 40; $i++) {
    Start-Sleep -Seconds 2
    try {
        $h = Invoke-RestMethod "http://localhost:8080/actuator/health" -TimeoutSec 3
        if ($h.status -eq "UP") { $up = $true; break }
    } catch { }
}
if ($up) { Write-Host "      Backend UP! OK." -ForegroundColor Green }
else     { Write-Host "      Backend ainda nao respondeu (pode estar compilando/subindo)." -ForegroundColor Yellow }

# --- [4/4] Frontend Angular (porta 4200) ---
Write-Host "[4/4] Frontend Angular (porta 4200)..." -ForegroundColor Yellow
if (Test-PortInUse 4200) {
    Write-Host "      Ja esta rodando. OK." -ForegroundColor Green
} else {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "
        `$host.UI.RawUI.WindowTitle = 'CreditVision - Frontend Angular :4200';
        Set-Location '$frontend';
        Write-Host '** Frontend Angular compilando... aguarde ~30s **' -ForegroundColor Green;
        npx ng serve --port 4200
    "
    Write-Host "      Frontend iniciando em janela separada..." -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Servicos:" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:4200" -ForegroundColor White
Write-Host "  Backend:  http://localhost:8080" -ForegroundColor White
Write-Host "  Banco:    PostgreSQL porta $PGPORT ($DB_NAME)" -ForegroundColor White
Write-Host ""
Write-Host "  Login: ana.vaz@creditvision.com.br" -ForegroundColor White
Write-Host "  Senha: Creditvision@2026" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Start-Sleep -Seconds 5
Start-Process "http://localhost:4200"
Write-Host "Pressione Enter para fechar esta janela (os servicos continuam rodando)." -ForegroundColor Gray
Read-Host
