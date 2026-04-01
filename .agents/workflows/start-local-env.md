---
description: Comment démarrer et maintenir l'environnement local actif pendant les modifications
---

## Prérequis
- Docker Desktop doit être en cours d'exécution
- Node.js 18+ installé

## Étape 1 — Activer l'exécution des scripts PowerShell (une seule fois)
Si PowerShell bloque les scripts, ouvrir PowerShell **en tant qu'Administrateur** et exécuter :
```
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## Étape 2 — Premier démarrage (tout lancer d'un coup)
// turbo
```powershell
cd c:\Users\elavi\Downloads\production-planning-master\production-planning-master
powershell -ExecutionPolicy Bypass -File .\start-local.ps1
```
Cela démarre :
- Tous les containers Docker en arrière-plan (mode -d)
- Le frontend Next.js dans une nouvelle fenêtre PowerShell avec hot-reload

## Étape 3 — Pendant les modifications

### Frontend (storefront/) — Aucune action requise
Le hot-reload Next.js détecte automatiquement chaque sauvegarde de fichier `.tsx/.ts/.css`.
Le navigateur se met à jour tout seul → **http://localhost:3000**

### Backend (Java) — Après chaque modification de code
// turbo
Reconstruire uniquement le service modifié :
```powershell
cd c:\Users\elavi\Downloads\production-planning-master\production-planning-master
powershell -ExecutionPolicy Bypass -File .\restart-service.ps1 production-service
```
Remplacer `production-service` par le nom du service modifié :
- `production-service` → modifications dans `production-service/`
- `user-service` → modifications dans `user-service/`
- `api-gateway` → modifications dans `api-gateway/`
- `discovery-service` → modifications dans `discovery-service/`
- `config-service` → modifications dans `config-service/`

## Étape 4 — Vérifier les logs d'un service
```powershell
docker-compose logs -f production-service
```

## Étape 5 — Arrêter tout à la fin de la session
```powershell
docker-compose down
```

## URLs utiles
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |
| Keycloak Admin | http://localhost:8086/auth (admin/admin) |
| RabbitMQ UI | http://localhost:15672 |
| Axon Server UI | http://localhost:8024 |
