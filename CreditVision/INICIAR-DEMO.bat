@echo off
title CreditVision - Iniciando Demo
color 0A
cls

echo.
echo  ========================================
echo   CreditVision - Iniciando Demo Local
echo  ========================================
echo.

:: Verificar Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERRO] Node.js nao encontrado no PATH!
    echo  Instale em: https://nodejs.org
    pause
    exit /b 1
)

echo  [1/2] Iniciando Backend Mock na porta 8080...
start "CreditVision - Backend (porta 8080)" cmd /k "cd /d "C:\PROJETOS SOLUTION\CREDITVISION\Codigo\mock-server" && node server.js"

echo  Aguardando backend inicializar...
timeout /t 4 /nobreak >nul

echo  [2/2] Iniciando Frontend Angular na porta 4200...
start "CreditVision - Frontend (porta 4200)" cmd /k "cd /d "C:\PROJETOS SOLUTION\CREDITVISION\Codigo\frontend" && npx ng serve --port 4200"

echo.
echo  ========================================
echo   Servicos iniciados!
echo.
echo   Backend:  http://localhost:8080
echo   Frontend: http://localhost:4200
echo.
echo   Aguarde ~30s para o Angular compilar,
echo   depois abra: http://localhost:4200
echo.
echo   Login: ana.vaz@creditvision.com.br
echo   Senha: Creditvision@2026
echo  ========================================
echo.

timeout /t 8 /nobreak >nul
start http://localhost:4200

echo  Pressione qualquer tecla para fechar esta janela.
echo  (Os dois terminais dos servicos continuarao abertos)
pause >nul
