const DEFAULT_DATA={companies:[],users:[{id:'super',companyId:null,name:'MEGA SERVICES DIABO',email:'mega@services.local',password:'admin123',role:'superadmin',status:'active'}],items:[],sales:[],payments:[],categories:{},orders:[],marketItems:[],caisseLogs:[],passwordResetRequests:[]};
async function ensureDB(env){
  if(!env.DB) throw new Error('Binding D1 manquant : DB');
  await env.DB.exec(`CREATE TABLE IF NOT EXISTS global3_store (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL);`);
}
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}})}
async function readData(env){
  await ensureDB(env);
  const row=await env.DB.prepare('SELECT data FROM global3_store WHERE id=?').bind('main').first();
  if(!row){await env.DB.prepare('INSERT INTO global3_store(id,data,updated_at) VALUES(?,?,?)').bind('main',JSON.stringify(DEFAULT_DATA),new Date().toISOString()).run(); return DEFAULT_DATA;}
  try{return JSON.parse(row.data)}catch(e){return DEFAULT_DATA}
}
async function writeData(env,data){
  await ensureDB(env);
  await env.DB.prepare('INSERT INTO global3_store(id,data,updated_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at').bind('main',JSON.stringify(data||DEFAULT_DATA),new Date().toISOString()).run();
}
async function sessionFromCookie(env,request){
  const cookie=request.headers.get('Cookie')||'';
  const m=cookie.match(/(?:^|; )g3sid=([^;]+)/);
  if(!m||!env.GLOBAL3_KV) return null;
  const raw=await env.GLOBAL3_KV.get('session:'+decodeURIComponent(m[1]));
  if(!raw) return null;
  try{return JSON.parse(raw)}catch(e){return null}
}
export async function onRequest(context){
  try{
    const {request,env}=context;
    if(request.method==='GET'){
      const data=await readData(env);
      const session=await sessionFromCookie(env,request);
      return json({ok:true,data,session});
    }
    if(request.method==='POST'){
      const body=await request.json().catch(()=>({}));
      await writeData(env,body.data||DEFAULT_DATA);
      return json({ok:true,savedAt:new Date().toISOString()});
    }
    return json({ok:false,error:'Méthode non autorisée'},405);
  }catch(e){return json({ok:false,error:e.message||String(e)},500)}
}
