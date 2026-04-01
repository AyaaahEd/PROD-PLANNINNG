# ============================================================
#  restart-service.ps1 — Reconstruit et redémarre un service
#  Usage: .\restart-service.ps1 <nom-du-service>
#  Exemple: .\restart-service.ps1 production-service
# ============================================================

param(
    [Parameter(Mandatory=$true)]
    [ValidateSet(
        "production-service",
        "user-service",
        "api-gateway",
        "discovery-service",
        "config-service"
    )]
    [string]$ServiceName
)

$ROOT = $PSScriptRoot
Set-Location $ROOT

Write-Host ""
Write-Host "🔄 Reconstruction de '$ServiceName'..." -ForegroundColor Yellow
Write-Host ""

# Arrêt du service ciblé uniquement
docker-compose stop $ServiceName

# Reconstruction + redémarrage en arrière-plan
docker-compose up -d --build $ServiceName

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "  ✅ '$ServiceName' redémarré avec succès !" -ForegroundColor Green
    Write-Host "     Logs: docker-compose logs -f $ServiceName" -ForegroundColor Gray
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "  ❌ Erreur lors du redémarrage de '$ServiceName'" -ForegroundColor Red
    Write-Host "     Vérifiez les logs: docker-compose logs $ServiceName" -ForegroundColor Gray
    Write-Host ""
}
