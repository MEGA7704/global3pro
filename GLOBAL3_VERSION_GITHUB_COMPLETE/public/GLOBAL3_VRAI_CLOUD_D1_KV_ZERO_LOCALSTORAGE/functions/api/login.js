function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}})}
function sid(){return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)+Date.now().toString(36)}
export async function onRequestPost({request,env}){
  try{
    if(!env.GLOBAL3_KV) throw new Error('Binding KV manquant : GLOBAL3_KV');
    const body=await request.json().catch(()=>({}));
    if(!body.userId||!body.email) return json({ok:false,error:'Identifiants invalides'},400);
    const id=sid();
    const session={userId:body.userId,email:body.email,role:body.role||'',companyId:body.companyId||null,loginAt:Date.now(),expiresAt:null};
    await env.GLOBAL3_KV.put('session:'+id,JSON.stringify(session),{expirationTtl:60*60*24*7});
    return json({ok:true,session},{status:200}['status']||200,{'Set-Cookie':`g3sid=${id}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`});
  }catch(e){return json({ok:false,error:e.message||String(e)},500)}
}
