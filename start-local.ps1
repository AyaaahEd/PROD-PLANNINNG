# ============================================================
#  start-local.ps1 — Lance l'environnement de développement
#  Usage: .\start-local.ps1
# ============================================================

$ROOT = $PSScriptRoot

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Production Planning - Dev Environment" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Démarrage des containers Docker en arrière-plan (détaché)
Write-Host "[1/2] Démarrage des services Docker (mode détaché)..." -ForegroundColor Yellow
Set-Location $ROOT
docker-compose up -d --build

if ($LASTEXITCODE -ne 0) {
    Write-Host "ERREUR: docker-compose a échoué." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "  [OK] Services backend démarrés :" -ForegroundColor Green
Write-Host "     API Gateway        -> http://localhost:8080" -ForegroundColor White
Write-Host "     Discovery (Eureka) -> http://localhost:8761" -ForegroundColor White
Write-Host "     User Service       -> http://localhost:8081" -ForegroundColor White
Write-Host "     Production Service -> http://localhost:8084" -ForegroundColor White
Write-Host "     MongoDB            -> localhost:27017" -ForegroundColor White
Write-Host "     RabbitMQ UI        -> http://localhost:15672" -ForegroundColor White
Write-Host "     Axon Server UI     -> http://localhost:8024" -ForegroundColor White
Write-Host "     Keycloak           -> http://localhost:8086/auth" -ForegroundColor White
Write-Host ""

# 2. Démarrage du frontend Next.js (fenêtre séparée) avec hot-reload
Write-Host "[2/2] Démarrage du frontend Next.js (hot-reload activé)..." -ForegroundColor Yellow

Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$ROOT'; `$env:NODE_OPTIONS='--max-old-space-size=4096'; cmd /c 'npx turbo run dev --filter=storefront --no-daemon'"
) -WindowStyle Normal

Write-Host ""
Write-Host "  [OK] Frontend démarré (hot-reload) :" -ForegroundColor Green
Write-Host "     Storefront -> http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Tout est démarré ! Bonne session     " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  💡 Lors des modifications :" -ForegroundColor Magenta
Write-Host "     Frontend  -> Sauvegardez le fichier" -ForegroundColor White
Write-Host "     Backend   -> Executez: .\restart-service.ps1 [nom-du-service]" -ForegroundColor White
Write-Host ""
