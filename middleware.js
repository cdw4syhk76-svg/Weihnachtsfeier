// Zugangscode für die Online-Quizshow: ohne passenden Code gibt es nur die Code-Seite.
// Läuft als Vercel Routing Middleware vor jeder Anfrage (Seite und Medien).
// Zugangscode und Moderator-Schlüssel stehen NICHT im Repo, sondern in den Vercel-Umgebungsvariablen
// QUIZ_CODE und QUIZ_HOST_KEY.
export const config = { matcher: '/:path*' };

const COOKIE = 'quiz_zugang';
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const CODE = () => norm(process.env.QUIZ_CODE);
const HOST_KEY = () => String(process.env.QUIZ_HOST_KEY || '');
async function token() {
  const data = new TextEncoder().encode('weihnachtsquiz|' + CODE() + '|' + HOST_KEY());
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}
const goOn = () => new Response(null, { headers: { 'x-middleware-next': '1' } });

function page(error) {
  return new Response(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Weihnachts-Quizshow</title><meta name="robots" content="noindex">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#f4ead2;
background:radial-gradient(1200px 700px at 50% -10%,#24412f 0%,#132619 55%,#0c1a11 100%)}
form{width:min(92vw,380px);padding:2.2rem 2rem;border-radius:22px;background:rgba(20,38,27,.82);border:1px solid rgba(227,192,104,.35);box-shadow:0 30px 80px rgba(0,0,0,.45);text-align:center}
.star{font-size:2.4rem;color:#e3c068}h1{margin:.4rem 0 .3rem;font:600 1.7rem Georgia,serif;color:#f1dca8}p{margin:0 0 1.3rem;color:#cdbf9f;font-size:.95rem}
input{width:100%;padding:.85rem 1rem;border-radius:12px;border:1px solid rgba(227,192,104,.45);background:#0f2016;color:#fff;font-size:1.1rem;text-align:center;letter-spacing:.08em}
input:focus{outline:2px solid #e3c068;outline-offset:2px}
button{margin-top:1rem;width:100%;padding:.85rem;border:0;border-radius:999px;background:linear-gradient(180deg,#f3d98d,#c99b2e);color:#2a1d05;font-weight:700;font-size:1.05rem;cursor:pointer}
.err{margin:.9rem 0 0;color:#ff9b8a;font-size:.9rem}
</style></head><body>
<form method="post" action="/zugang">
<div class="star">❄</div><h1>Weihnachts-Quizshow</h1><p>Bitte den Zugangscode eingeben.</p>
<input name="code" type="password" autocomplete="current-password" autofocus placeholder="Code" aria-label="Zugangscode">
<button type="submit">Los geht's</button>${error ? '<p class="err">Der Code stimmt leider nicht.</p>' : ''}
</form></body></html>`, { status: error ? 401 : 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

export default async function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === '/zugang' && request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    if (CODE() && norm(form && form.get('code')) === CODE()) {
      return new Response(null, { status: 303, headers: {
        location: '/',
        'set-cookie': `${COOKIE}=${await token()}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`,
        'cache-control': 'no-store',
      } });
    }
    return page(true);
  }
  // Team-Seite fürs Handy: eigener Team-Code statt Zugangscode
  if (url.pathname === '/team' || url.pathname === '/team.html') return goOn();
  const cookie = request.headers.get('cookie') || '';
  const ok = CODE() && cookie.split(/;\s*/).includes(`${COOKIE}=${await token()}`);
  // Moderator-Schlüssel nur für Leute mit Zugangscode (die Team-Handys brauchen ihn nicht)
  if (url.pathname === '/host.js') {
    return new Response(ok ? `window.QUIZ_HOST=${JSON.stringify(HOST_KEY())};` : '/* kein Zugang */', {
      status: ok ? 200 : 401, headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' } });
  }
  if (ok) return goOn();
  if (url.pathname.startsWith('/media/')) return new Response('Zugang nur mit Code', { status: 401 });
  return page(false);
}
