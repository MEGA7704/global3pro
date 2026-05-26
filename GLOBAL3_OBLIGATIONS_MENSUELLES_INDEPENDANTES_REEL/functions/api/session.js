function cookie(name, value, maxAge) {
  const attrs = [`${name}=${value}`, 'Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax'];
  if (typeof maxAge === 'number') attrs.push(`Max-Age=${maxAge}`);
  return attrs.join('; ');
}
function getCookie(request, name) {
  const raw = request.headers.get('Cookie') || '';
  const found = raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='));
  return found ? found.slice(name.length+1) : '';
}
function token() {
  const a = new Uint8Array(24);
  crypto.getRandomValues(a);
  return Array.from(a).map(b=>b.toString(16).padStart(2,'0')).join('');
}
export async function onRequestGet(context) {
  try {
    const sid = getCookie(context.request, 'GLOBAL3_SESSION');
    if (!sid) return new Response(JSON.stringify({ session:null }), { headers:{ 'Content-Type':'application/json', 'Cache-Control':'no-store' } });
    const data = await context.env.GLOBAL3_KV.get('session:' + sid);
    return new Response(JSON.stringify({ session:data ? JSON.parse(data) : null }), { headers:{ 'Content-Type':'application/json', 'Cache-Control':'no-store' } });
  } catch (e) {
    return new Response(JSON.stringify({ session:null, error:e.message }), { headers:{ 'Content-Type':'application/json' } });
  }
}
export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const session = body.session || null;
    const sid = token();
    if (session) await context.env.GLOBAL3_KV.put('session:' + sid, JSON.stringify(session), { expirationTtl: 60 * 60 * 24 * 7 });
    return new Response(JSON.stringify({ success:true }), { headers:{ 'Content-Type':'application/json', 'Set-Cookie':cookie('GLOBAL3_SESSION', sid, 60*60*24*7) } });
  } catch (e) {
    return new Response(JSON.stringify({ success:false, error:e.message }), { status:500, headers:{ 'Content-Type':'application/json' } });
  }
}
export async function onRequestDelete(context) {
  try {
    const sid = getCookie(context.request, 'GLOBAL3_SESSION');
    if (sid) await context.env.GLOBAL3_KV.delete('session:' + sid);
    return new Response(JSON.stringify({ success:true }), { headers:{ 'Content-Type':'application/json', 'Set-Cookie':cookie('GLOBAL3_SESSION', '', 0) } });
  } catch (e) {
    return new Response(JSON.stringify({ success:false, error:e.message }), { status:500, headers:{ 'Content-Type':'application/json' } });
  }
}
