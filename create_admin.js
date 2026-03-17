const baseUrl = 'http://localhost:8086/auth';
fetch(`${baseUrl}/realms/master/protocol/openid-connect/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=password&client_id=admin-cli&username=admin&password=admin' })
  .then(r => r.json())
  .then(async token => {
    const auth = { Authorization: 'Bearer ' + token.access_token };
    const users = await fetch(`${baseUrl}/admin/realms/production-realm/users?username=admin`, { headers: auth }).then(r=>r.json());
    let userId;
    if (users.length === 0) {
      await fetch(`${baseUrl}/admin/realms/production-realm/users`, {
        method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', enabled: true })
      });
      const newUsers = await fetch(`${baseUrl}/admin/realms/production-realm/users?username=admin`, { headers: auth }).then(r=>r.json());
      userId = newUsers[0].id;
    } else {
      userId = users[0].id;
    }
    await fetch(`${baseUrl}/admin/realms/production-realm/users/${userId}/reset-password`, {
      method: 'PUT', headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'password', value: 'admin', temporary: false })
    });
    console.log('Admin user created/updated successfully.');
  }).catch(console.error);
