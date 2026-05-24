function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}})}
export async function onRequestPost({request,env}){
  const cookie=request.headers.get('Cookie')||'';
  const m=cookie.match(/(?:^|; )g3sid=([^;]+)/);
  if(m&&env.GLOBAL3_KV) await env.GLOBAL3_KV.delete('session:'+decodeURIComponent(m[1]));
  return json({ok:true},200,{'Set-Cookie':'g3sid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});
}
