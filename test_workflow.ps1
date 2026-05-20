$tokenResponse = Invoke-RestMethod -Uri "http://localhost:8086/auth/realms/production-realm/protocol/openid-connect/token" `
    -Method Post `
    -ContentType "application/x-www-form-urlencoded" `
    -Body @{
        client_id = "production-client"
        username = "admin"
        password = "admin"
        grant_type = "password"
    }

$token = $tokenResponse.access_token
Write-Host "Token acquired"

$body = Get-Content -Path "test_ro_3.json" -Raw

$response = Invoke-WebRequest -Uri "http://localhost:8084/pp/api/commands/rolls-out" `
    -Method Post `
    -Headers @{
        Authorization = "Bearer $token"
        "Content-Type" = "application/json"
    } `
    -Body $body

Write-Host "Response Status: $($response.StatusCode)"
