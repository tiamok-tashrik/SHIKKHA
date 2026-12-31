// SHIKKHA — Cloudflare Pages "advanced mode" worker.
// Serves the static app with security headers. TIAMOK AI runs entirely on the student's device
// (tiamok-brain.js), so there is no AI key, no AI endpoint and no outside AI service.

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join('; ')
};

const jres = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...SECURITY_HEADERS }
});

function withSecurity(res, pathname) {
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) r.headers.set(k, v);
  if (pathname === '/' || pathname.endsWith('.html') || pathname === '/sw.js' || pathname === '/manifest.webmanifest') r.headers.set('Cache-Control', 'no-cache');
  return r;
}

// Sets the offline cache version from the files' fingerprints (ETags), so publishing
// a changed file is enough: nobody has to edit the version in sw.js by hand.
async function versionedSw(request, env) {
  const get = async (path, method) => {
    let url = new URL(path, request.url);
    for (let hop = 0; hop < 3; hop++) {
      const r = await env.ASSETS.fetch(new Request(url, { method }));
      const to = r.status >= 300 && r.status < 400 && r.headers.get('Location');
      if (!to) return r;
      url = new URL(to, url);
    }
    throw new Error('redirect loop');
  };
  const res = await get('/sw.js', 'GET');
  if (!res.ok) return res;
  let text = await res.text();
  try {
    const files = [...text.match(/const FILES=\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
    const tags = await Promise.all(files.map(async f => {
      const tag = (await get('/' + f.replace(/^\.\//, ''), 'HEAD')).headers.get('ETag');
      if (!tag) throw new Error('no ETag for ' + f);
      return tag.replace(/^W\//, '');
    }));
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text + tags.join()));
    const id = [...new Uint8Array(hash)].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('');
    text = text.replace(/const V='[^']*'/, `const V='shikkha-${id}'`);
  } catch (e) {
    console.warn('sw version left as written:', e.message);
  }
  return new Response(text, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/health') return jres(200, { ok: true, ai: 'on-device' });
    if (url.pathname.startsWith('/api/')) return jres(404, { error: 'Not found.' });
    if (request.method !== 'GET' && request.method !== 'HEAD') return jres(405, { error: 'Method not allowed.' });
    const res = url.pathname === '/sw.js' ? await versionedSw(request, env) : await env.ASSETS.fetch(request);
    return withSecurity(res, url.pathname);
  }
};
