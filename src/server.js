const http = require('http');
const { randomUUID } = require('crypto');

const state = {
  orgs: new Map(),
  users: new Map(),
  licenses: new Map(),
};

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => { data += chunk; });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); }
      catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

function routeNotFound(res) {
  json(res, 404, { error: 'not_found' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');

  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      return json(res, 200, { status: 'ok' });
    }

    if (req.method === 'POST' && url.pathname === '/api/orgs') {
      const body = await readBody(req);
      if (!body.name) return json(res, 400, { error: 'name_required' });
      const org = { id: randomUUID(), name: body.name };
      state.orgs.set(org.id, org);
      return json(res, 201, org);
    }

    if (req.method === 'POST' && url.pathname === '/api/users') {
      if ((req.headers['x-actor-role'] || '') !== 'admin') {
        return json(res, 403, { error: 'forbidden' });
      }
      const body = await readBody(req);
      if (!state.orgs.has(body.orgId)) return json(res, 404, { error: 'org_not_found' });
      const duplicate = [...state.users.values()].find(u => u.orgId === body.orgId && u.email === body.email);
      if (duplicate) return json(res, 409, { error: 'duplicate_invitation' });
      if (!body.email || !body.role) return json(res, 400, { error: 'email_and_role_required' });
      const user = { id: randomUUID(), orgId: body.orgId, email: body.email, role: body.role, invited: true };
      state.users.set(user.id, user);
      return json(res, 201, user);
    }

    if (req.method === 'POST' && url.pathname === '/api/licenses') {
      const body = await readBody(req);
      if (!state.users.has(body.userId)) return json(res, 404, { error: 'user_not_found' });
      const license = { id: randomUUID(), userId: body.userId, product: body.product || 'default', status: 'active' };
      state.licenses.set(license.id, license);
      return json(res, 201, license);
    }

    const onboardingMatch = url.pathname.match(/^\/api\/onboarding\/([^/]+)$/);
    if (req.method === 'GET' && onboardingMatch) {
      const userId = onboardingMatch[1];
      const user = state.users.get(userId);
      if (!user) return json(res, 404, { error: 'user_not_found' });
      const license = [...state.licenses.values()].find(l => l.userId === userId && l.status === 'active');
      return json(res, 200, {
        userId,
        userInvited: user.invited === true,
        role: user.role,
        licenseActive: Boolean(license),
        ready: user.invited === true && Boolean(license),
      });
    }

    if (req.method === 'POST' && url.pathname === '/api/cleanup') {
      const body = await readBody(req);
      const userIds = [...state.users.values()].filter(u => u.orgId === body.orgId).map(u => u.id);
      let removed = 0;
      for (const [id, license] of state.licenses.entries()) {
        if (userIds.includes(license.userId)) { state.licenses.delete(id); removed += 1; }
      }
      for (const id of userIds) { if (state.users.delete(id)) removed += 1; }
      if (state.orgs.delete(body.orgId)) removed += 1;
      return json(res, 200, { removed });
    }

    return routeNotFound(res);
  } catch (err) {
    return json(res, 400, { error: 'bad_request', detail: err.message });
  }
});

const port = Number(process.env.PORT || 3000);
server.listen(port, '127.0.0.1', () => {
  console.log(`ValidTec demo API listening on http://127.0.0.1:${port}`);
});
