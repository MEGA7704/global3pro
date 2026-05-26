const json = (obj, init = {}) => new Response(JSON.stringify(obj), {
  ...init,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(init.headers || {})
  }
});

async function ensureDB(env){
  if(!env.DB) throw new Error('Binding D1 DB manquant. Dans Cloudflare Pages, liez votre base D1 avec le nom de binding exact: DB');
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS backups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id TEXT NOT NULL,
    data TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`).run();
}

function needKV(env){
  if(!env.GLOBAL3_KV) throw new Error('Binding KV manquant. Dans Cloudflare Pages, liez votre namespace KV avec le nom de binding exact: GLOBAL3_KV');
}

function getCookie(request, name){
  const raw = request.headers.get('Cookie') || '';
  const part = raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='));
  return part ? decodeURIComponent(part.slice(name.length+1)) : '';
}
function setCookie(name, value, maxAge){
  const attrs = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax'];
  if(typeof maxAge === 'number') attrs.push(`Max-Age=${maxAge}`);
  return attrs.join('; ');
}
function token(){
  const a = new Uint8Array(24);
  crypto.getRandomValues(a);
  return Array.from(a).map(b=>b.toString(16).padStart(2,'0')).join('');
}

async function handleApi(request, env){
  const url = new URL(request.url);

  if(url.pathname === '/api/health'){
    return json({ ok:true, kv:!!env.GLOBAL3_KV, d1:!!env.DB, time:new Date().toISOString() });
  }

  if(url.pathname === '/api/load' && request.method === 'GET'){
    try{
      needKV(env);
      await ensureDB(env);
      const companyId = url.searchParams.get('companyId') || 'global3_all';
      const key = 'company:' + companyId;
      const kvData = await env.GLOBAL3_KV.get(key);
      if(kvData){
        return new Response(kvData, { headers:{ 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' } });
      }
      const last = await env.DB.prepare('SELECT data FROM backups WHERE company_id = ? ORDER BY id DESC LIMIT 1').bind(companyId).first();
      return new Response(last?.data || '{}', { headers:{ 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' } });
    }catch(e){ return json({ success:false, error:e.message }, { status:500 }); }
  }

  if(url.pathname === '/api/save' && request.method === 'POST'){
    try{
      needKV(env);
      await ensureDB(env);
      const body = await request.json();
      const companyId = body.companyId || 'global3_all';
      const payload = body.data ? body.data : body;
      const data = JSON.stringify(payload);
      await env.GLOBAL3_KV.put('company:' + companyId, data);
      await env.DB.prepare('INSERT INTO backups (company_id, data, created_at) VALUES (?, ?, ?)')
        .bind(companyId, data, new Date().toISOString()).run();
      return json({ success:true, message:'Sauvegarde cloud effectuée' });
    }catch(e){ return json({ success:false, error:e.message }, { status:500 }); }
  }

  if(url.pathname === '/api/session' && request.method === 'GET'){
    try{
      needKV(env);
      const sid = getCookie(request, 'GLOBAL3_SESSION');
      if(!sid) return json({ session:null });
      const data = await env.GLOBAL3_KV.get('session:' + sid);
      return json({ session:data ? JSON.parse(data) : null });
    }catch(e){ return json({ session:null, error:e.message }); }
  }

  if(url.pathname === '/api/session' && request.method === 'POST'){
    try{
      needKV(env);
      const body = await request.json().catch(()=>({}));
      const session = body.session || null;
      const sid = token();
      if(session) await env.GLOBAL3_KV.put('session:' + sid, JSON.stringify(session), { expirationTtl: 60*60*24*7 });
      return json({ success:true }, { headers:{ 'Set-Cookie':setCookie('GLOBAL3_SESSION', sid, 60*60*24*7) } });
    }catch(e){ return json({ success:false, error:e.message }, { status:500 }); }
  }

  if(url.pathname === '/api/session' && request.method === 'DELETE'){
    try{
      needKV(env);
      const sid = getCookie(request, 'GLOBAL3_SESSION');
      if(sid) await env.GLOBAL3_KV.delete('session:' + sid);
      return json({ success:true }, { headers:{ 'Set-Cookie':setCookie('GLOBAL3_SESSION', '', 0) } });
    }catch(e){ return json({ success:false, error:e.message }, { status:500 }); }
  }

  return json({ success:false, error:'API introuvable: ' + url.pathname }, { status:404 });
}

export default {
  async fetch(request, env, ctx){
    const url = new URL(request.url);
    if(url.pathname.startsWith('/api/')) return handleApi(request, env, ctx);
    return env.ASSETS.fetch(request);
  }
};
