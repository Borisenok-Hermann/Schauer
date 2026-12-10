/* Schauer Push-Worker (Cloudflare)
   Sendet eine stille "Tickle"-Push, sobald für einen Standort eine neue
   DWD-Warnung aktiv ist. Die App (Service Worker) holt dann die Warnung
   von Bright Sky und zeigt die Benachrichtigung.

   Benötigt:
   - KV-Namespace, gebunden als  SUBS
   - Secret  VAPID_PRIVATE   (nur der private d-Teil, base64url)
   - Cron-Trigger (z. B. alle 20 Min)
   Siehe ANLEITUNG.md. */

const VAPID_PUBLIC = 'BMJ8bJZSoJwt4nmAD8RYLyTKrIUqOgN-vCwN_AUzOA5FZpXPNzsIfWbuelLxm5kLO2tpvPyMfKhdA7ttdTr8How';
const VAPID_SUBJECT = 'mailto:info@schauer.app';

function b64uToBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  s += '='.repeat((4 - s.length % 4) % 4);
  const bin = atob(s), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return b;
}
function bytesToB64u(buf) {
  const a = new Uint8Array(buf); let s = '';
  for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function sha(s) {
  return bytesToB64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))).slice(0, 24);
}

async function vapidAuth(endpoint, privD) {
  const pub = b64uToBytes(VAPID_PUBLIC);
  const x = bytesToB64u(pub.slice(1, 33)), y = bytesToB64u(pub.slice(33, 65));
  const key = await crypto.subtle.importKey('jwk',
    { kty: 'EC', crv: 'P-256', x, y, d: privD, ext: true },
    { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = o => bytesToB64u(new TextEncoder().encode(JSON.stringify(o)));
  const unsigned = enc({ typ: 'JWT', alg: 'ES256' }) + '.' +
    enc({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: VAPID_SUBJECT });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(unsigned));
  return 'vapid t=' + unsigned + '.' + bytesToB64u(sig) + ', k=' + VAPID_PUBLIC;
}
async function sendTickle(endpoint, privD) {
  return fetch(endpoint, { method: 'POST', headers: {
    'Authorization': await vapidAuth(endpoint, privD), 'TTL': '3600', 'Urgency': 'high'
  }});
}

async function checkAll(env) {
  const list = await env.SUBS.list({ prefix: 's:' });
  for (const k of list.keys) {
    const rec = await env.SUBS.get(k.name, 'json');
    if (!rec || !rec.sub || !rec.sub.endpoint) continue;
    let alerts = [];
    try {
      const r = await fetch(`https://api.brightsky.dev/alerts?lat=${rec.lat}&lon=${rec.lon}&tz=Europe/Berlin`);
      if (r.ok) alerts = (await r.json()).alerts || [];
    } catch (e) { continue; }
    const ids = alerts.map(a => String(a.id ?? a.alert_id)).filter(Boolean);
    const sent = rec.sent || [];
    const fresh = ids.some(id => !sent.includes(id));
    if (fresh) {
      try {
        const resp = await sendTickle(rec.sub.endpoint, env.VAPID_PRIVATE);
        if (resp.status === 404 || resp.status === 410) { await env.SUBS.delete(k.name); continue; }
      } catch (e) {}
    }
    if (JSON.stringify(sent) !== JSON.stringify(ids)) {
      rec.sent = ids; rec.ts = Date.now();
      await env.SUBS.put(k.name, JSON.stringify(rec));
    }
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (url.pathname === '/subscribe' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
      if (!b.subscription || !b.subscription.endpoint) return json({ error: 'no subscription' }, 400);
      await env.SUBS.put('s:' + await sha(b.subscription.endpoint),
        JSON.stringify({ sub: b.subscription, lat: b.lat, lon: b.lon, sent: [], ts: Date.now() }));
      return json({ ok: true });
    }
    if (url.pathname === '/unsubscribe' && req.method === 'POST') {
      let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
      if (b.endpoint) await env.SUBS.delete('s:' + await sha(b.endpoint));
      return json({ ok: true });
    }
    if (url.pathname === '/test' && req.method === 'POST') {
      // Test-Push an alle Abos (zum Prüfen der Einrichtung)
      let n = 0;
      const list = await env.SUBS.list({ prefix: 's:' });
      for (const k of list.keys) {
        const rec = await env.SUBS.get(k.name, 'json');
        if (rec && rec.sub) { try { await sendTickle(rec.sub.endpoint, env.VAPID_PRIVATE); n++; } catch (e) {} }
      }
      return json({ ok: true, sent: n });
    }
    if (url.pathname === '/') return new Response('Schauer Push Worker läuft.', { headers: cors });
    return json({ error: 'not found' }, 404);
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(checkAll(env)); }
};
