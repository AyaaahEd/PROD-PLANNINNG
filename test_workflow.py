import requests
import json

# 1. Get Token
url_token = "http://localhost:8086/auth/realms/production-realm/protocol/openid-connect/token"
payload_token = {
    'client_id': 'production-client',
    'username': 'admin',
    'password': 'admin',
    'grant_type': 'password'
}
response_token = requests.post(url_token, data=payload_token)
token = response_token.json()['access_token']

print(f"Token acquired: {token[:20]}...")

# 2. Create RollsOut
url_ro = "http://localhost:8084/pp/api/commands/rolls-out"
headers = {
    'Authorization': f'Bearer {token}',
    'Content-Type': 'application/json'
}
with open('test_ro.json', 'r') as f:
    payload_ro = json.load(f)

response_ro = requests.post(url_ro, headers=headers, json=payload_ro)

print(f"Response status: {response_ro.status_code}")
print(f"Response body: {response_ro.text}")
