const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:3000';

function assert(condition, message) {
  if (!condition) throw new Error(`Assertion failed: ${message}`);
}

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = await response.json();
  return { response, body };
}

async function main() {
  let r = await request('/health');
  assert(r.response.status === 200 && r.body.status === 'ok', 'health check');

  r = await request('/api/orgs', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'ValidTec Smoke Org' })
  });
  assert(r.response.status === 201, 'organization created');
  const orgId = r.body.id;

  r = await request('/api/users', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Actor-Role': 'admin' },
    body: JSON.stringify({ orgId, email: 'smoke@example.test', role: 'Analyst' })
  });
  assert(r.response.status === 201 && r.body.role === 'Analyst', 'user invited');
  const userId = r.body.id;

  r = await request('/api/users', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Actor-Role': 'admin' },
    body: JSON.stringify({ orgId, email: 'smoke@example.test', role: 'Analyst' })
  });
  assert(r.response.status === 409, 'duplicate invite rejected');

  r = await request('/api/users', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Actor-Role': 'viewer' },
    body: JSON.stringify({ orgId, email: 'blocked@example.test', role: 'Analyst' })
  });
  assert(r.response.status === 403, 'unauthorized invite rejected');

  r = await request('/api/licenses', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, product: 'ValidTec Desktop' })
  });
  assert(r.response.status === 201 && r.body.status === 'active', 'license active');

  r = await request(`/api/onboarding/${userId}`);
  assert(r.response.status === 200 && r.body.ready === true, 'onboarding ready');

  r = await request('/api/cleanup', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orgId })
  });
  assert(r.response.status === 200 && r.body.removed >= 3, 'cleanup removed synthetic data');

  console.log('PASS: Track 5 native onboarding smoke test');
}

main().catch(err => {
  console.error(err.stack || err);
  process.exit(1);
});
