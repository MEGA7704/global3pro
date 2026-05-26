'use strict';
const $=s=>document.querySelector(s); const app=$('#app');
const K='GLOBAL3_DATA_V2', S='GLOBAL3_SESSION_V2';
const id=p=>p+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);
const today=()=>new Date().toISOString().slice(0,10);
const randomPart=(len=8)=>{const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let out=''; for(let i=0;i<len;i++) out+=chars[Math.floor(Math.random()*chars.length)]; return out};
const autoCode=()=> randomPart(7); // Code produit/service : 7 caractères, chiffres et lettres, sans espace
function uniqueItemCode(d,cid,currentId=''){
  d.items=d.items||[];
  let code='';
  do{ code=autoCode(); }while(d.items.some(i=>i.companyId===cid&&i.id!==currentId&&String(i.code||'').toUpperCase()===code.toUpperCase()));
  return code;
}
const money=n=>Number(n||0).toLocaleString('fr-FR')+' FCFA';
const supportPhone='2250777041790';
const supportEmail='megaservicediabo@gmail.com';

const GLOBAL3_PLANS={
  FREE:{code:'FREE',label:'Plan gratuit — FREE',price:0,statut:'FREE',target:'Petits commerces, débutants et test de la plateforme.',maxUsers:1,maxItems:5,maxCategories:1,limits:['1 seule catégorie autorisée : produits OU services','Maximum 5 produits OU 5 services','1 seul utilisateur : administrateur uniquement','Accès limité aux sections Accueil, Vente, Panier, Rapport, Stock, 12 mois et Paramètre','Factures avec branding GLOBAL 3 visible en filigrane centré sans cacher les textes'],features:['Accueil','Vente simple','Panier','Rapport simple','Stock limité','12 mois','Paramètre limité','Historique des ventes','Impression de factures avec branding GLOBAL 3'],restrictions:['Marketplace','Multi-utilisateurs','Produits illimités','Services illimités','Clients sous contrat']},
  BUSINESS:{code:'BUSINESS',label:'Plan Business',price:3500,statut:'BUSINESS',target:'PME, boutiques et entreprises de services.',maxUsers:3,maxItems:Infinity,maxCategories:Infinity,limits:['Multi-utilisateurs limité à 3 utilisateurs','Clients sous contrat inclus','Marketplace public non inclus'],features:['Catégories limitées','Produits limités','Services limités','Multi-utilisateurs limités','Gestion avancée','Rapports détaillés','Facturation professionnelle','Clients sous contrat'],restrictions:['Marketplace public']},
  BUSINESS_PLUS:{code:'BUSINESS_PLUS',label:'Plan Business Plus',price:5500,statut:'BUSINESS_PLUS',target:'Grandes entreprises, commerces premium et entreprises voulant vendre publiquement.',maxUsers:Infinity,maxItems:Infinity,maxCategories:Infinity,limits:['Accès total premium'],features:['Toutes les fonctionnalités BUSINESS','Marketplace intégré','Boutique publique moderne avec inscription client et panier','Publication des produits et services avec photo','Réception des commandes clients','Panier moderne','Promotions','Gestion des livraisons','Publicités marketplace','Référencement dans GLOBAL MARKET','Support prioritaire'],restrictions:[]}
};
function planCode(company){const raw=String(company?.planCode||company?.plan||company?.status||'FREE').toUpperCase(); if(raw.includes('BUSINESS_PLUS')||raw.includes('PLUS')) return 'BUSINESS_PLUS'; if(raw.includes('BUSINESS')) return 'BUSINESS'; return 'FREE'}
function planDef(company){return GLOBAL3_PLANS[planCode(company)]||GLOBAL3_PLANS.FREE}
function hasPlanFeature(company,feature){const code=planCode(company); if(feature==='marketplace'||feature==='public_shop'||feature==='public_market') return code==='BUSINESS_PLUS'; if(feature==='multi_users') return code==='BUSINESS'||code==='BUSINESS_PLUS'; if(feature==='unlimited_items'||feature==='unlimited_categories'||feature==='qr'||feature==='contracts') return code==='BUSINESS'||code==='BUSINESS_PLUS'; return true}
function maxUsersAllowed(company){return planDef(company).maxUsers}
function userLimitLabel(company){const n=maxUsersAllowed(company); return n===Infinity?'illimité':String(n)}
function canCreateMoreUsers(company,d){const n=maxUsersAllowed(company); if(n===Infinity) return true; return (d.users||[]).filter(u=>u.companyId===company.id).length < n}
function planStatusText(company){return planDef(company).statut}
function renderPlanBadges(company){const p=planDef(company); return p.features.map(f=>`<span>✅ ${esc(f)}</span>`).join('')}
function assertPlanFeature(company,feature,msg){if(!hasPlanFeature(company,feature)){alert(msg||'Fonction réservée à un abonnement supérieur. Contactez MEGA SERVICES pour activer le plan adapté.'); return false} return true}
function activateCompanyPlan(cid,code){const d=seed(), c=(d.companies||[]).find(x=>x.id===cid), p=GLOBAL3_PLANS[code]; if(!c||!p)return; let days=code==='FREE'?30:Number(prompt('Durée de l’abonnement en jours :', code==='BUSINESS_PLUS'?'30':'30')||30); let amount=code==='FREE'?0:Number(prompt('Montant payé :','0')||0); c.planCode=code; c.plan=p.label; c.status=code; c.subscriptionStart=today(); c.subscriptionEnd=new Date(Date.now()+days*86400000).toISOString().slice(0,10); c.updatedAt=new Date().toISOString(); d.payments=d.payments||[]; d.payments.push({id:id('pay'),ref:'PAY-'+today().replaceAll('-','')+'-'+randomPart(4),companyId:cid,amount,plan:p.label,status:code==='FREE'?'Gratuit':'Payé',date:new Date().toISOString(),method:code==='FREE'?'-':'Activation Super Admin'}); save(d); closeSuperModal(); renderSuper(); alert(p.label+' activé avec succès.');}
function planActivationButtons(cid,currentCode){return `<div class="planActivationBox"><h3>Activation abonnement par Super Admin</h3><p>Activez le plan choisi par l’utilisateur. Les accès et restrictions sont appliqués automatiquement.</p><div class="planButtons"><button class="${currentCode==='FREE'?'active':''}" onclick="activateCompanyPlan('${cid}','FREE')">Activer FREE</button><button class="${currentCode==='BUSINESS'?'active':''}" onclick="activateCompanyPlan('${cid}','BUSINESS')">Activer BUSINESS</button><button class="${currentCode==='BUSINESS_PLUS'?'active':''}" onclick="activateCompanyPlan('${cid}','BUSINESS_PLUS')">Activer BUSINESS PLUS</button></div></div>`}

const slugify=s=>String(s||'boutique').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'boutique';
function secureDocLink(ref){return location.origin+location.pathname+'#doc/'+encodeURIComponent(ref)}
function qrPayload(ref,company,total,date){return JSON.stringify({document:ref,entreprise:company?.name||'',date:date||today(),montant:Number(total||0),lien:secureDocLink(ref)})}
function qrImg(data,size=150){return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encodeURIComponent(data)}`}
function qrBlock(ref,company,total,date){return ''}

function g3AmountWords(n){
  n=Math.round(Number(n||0));
  const units=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize'];
  const tens=['','','vingt','trente','quarante','cinquante','soixante'];
  function under100(x){
    if(x<17)return units[x]; if(x<20)return 'dix-'+units[x-10]; if(x<70){const t=Math.floor(x/10),u=x%10; return tens[t]+(u?'-'+(u===1?'et-un':units[u]):'');}
    if(x<80)return 'soixante-'+under100(x-60); if(x<100)return 'quatre-vingt'+(x===80?'':'-'+under100(x-80));
  }
  function under1000(x){const h=Math.floor(x/100),r=x%100; let out=''; if(h){out=(h===1?'cent':units[h]+' cent')+(r?' ':'');} return out+(r?under100(r):'');}
  if(n===0)return 'ZÉRO FRANC CFA';
  let parts=[]; const millions=Math.floor(n/1000000); n%=1000000; const thousands=Math.floor(n/1000); const rest=n%1000;
  if(millions) parts.push((millions===1?'un':under1000(millions))+' million'+(millions>1?'s':''));
  if(thousands) parts.push(thousands===1?'mille':under1000(thousands)+' mille');
  if(rest) parts.push(under1000(rest));
  return (parts.join(' ')+' francs cfa').toUpperCase();
}
function premiumSaleInvoiceHTML(company,s,ref,dt){
  const qty=Number(s.qty||1), unit=Number(s.unit||0), fee=Number(s.serviceFee||0), total=Number(s.total||0);
  return `<div class="reportBox premiumInvoice premiumInvoiceModel">${freeWatermark(company)}
    <div class="premiumInvoiceTitle"><div class="goldSide"></div><h1>FACTURE / REÇU DE VENTE</h1><div class="goldSide"></div></div>
    <div class="invoiceBadge">N° ${esc(ref)}</div>
    <div class="premiumClientBox">
      <div class="premiumClientLeft"><div class="premiumClientIcon">♡</div><div><h2>CLIENT</h2><p>${esc(s.client||'Non précisé')}</p><span></span></div></div>
      <div class="premiumClientDetails">
        <div><b>Produit / Service</b><span>${esc(s.name||'')}</span></div>
        <div><b>Quantité</b><span>${qty}</span></div>
        <div><b>Prix unitaire</b><span>${money(unit)}</span></div>
        <div><b>Frais de service</b><span>${money(fee)}</span></div>
      </div>
    </div>
    <table class="premiumInvoiceTable"><thead><tr><th>N°</th><th>DÉSIGNATION</th><th>QUANTITÉ</th><th>PRIX UNIT. (FCFA)</th><th>MONTANT (FCFA)</th></tr></thead><tbody>
      <tr><td>1</td><td><b>${esc(s.name||'')}</b><br><em>Produit / Service</em></td><td>${qty}</td><td>${Number(unit||0).toLocaleString('fr-FR')}</td><td>${Number(total||0).toLocaleString('fr-FR')}</td></tr>
    </tbody></table>
    <div class="premiumTotalsGrid">
      <div class="amountWordsCard"><div class="docIcon">▧</div><div><p>Arrêtée la présente facture à la somme de :</p><h2>${g3AmountWords(total)}</h2><h3>( ${money(total)} )</h3></div></div>
      <div class="totalCard"><div class="totalLineV2"><b>TOTAL HT</b><span>${money(total-fee)}</span></div><div class="totalLineV2"><b>FRAIS DE SERVICE</b><span>${money(fee)}</span></div><div class="totalFinalV2"><b>TOTAL TTC</b><span>${money(total)}</span></div></div>
    </div>
    <div class="premiumBottomWave"></div>
  </div>`;
}

function getSubscriptionInfo(company,users=[]){const end=new Date((company?.subscriptionEnd||today())+'T23:59:59'); const left=Math.max(0,Math.ceil((end-new Date())/86400000)); return {left,status:statusCompany(company),users:users.length}}
function marketplaceUrl(company){return location.origin+location.pathname+'#boutique/'+slugify(company?.name||'entreprise')}
function shareText(txt){if(navigator.share){navigator.share({text:txt}).catch(()=>{})}else{navigator.clipboard?.writeText(txt); alert('Lien copié / prêt à partager.')}}

const YK='GLOBAL3_MANAGEMENT_YEAR_V1';
const MK='GLOBAL3_ACTIVE_MONTH_V1';
const monthsList=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

function getCompanyCategoryRecords(d,cid){
  d.categories=d.categories||{};
  const saved=Array.isArray(d.categories[cid])?d.categories[cid]:[];
  const map=new Map();
  saved.forEach(c=>{ if(c&&c.name) map.set(String(c.name), {name:String(c.name), kind:(c.kind==='service'?'service':'boutique')}); });
  (d.items||[]).filter(i=>i.companyId===cid&&i.cat).forEach(i=>{
    if(!map.has(i.cat)) map.set(i.cat,{name:i.cat,kind:(String(i.type||'boutique')==='service'?'service':'boutique')});
  });
  const arr=[...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'fr'));
  d.categories[cid]=arr;
  return arr;
}
function getCompanyCategories(d,cid){return getCompanyCategoryRecords(d,cid).map(c=>c.name)}
function categoryKind(cat){
  const {d,company}=current();
  const rec=company?getCompanyCategoryRecords(d,company.id).find(c=>c.name===cat):null;
  return rec?.kind || 'boutique';
}
function saveCompanyCategoryRecords(d,cid,records){d.categories=d.categories||{}; d.categories[cid]=records;}

function getManageYear(){
  const {company}=current();
  return Number(company?.managementYear || new Date().getFullYear());
}
function getActiveMonth(){
  const {company}=current();
  const m=Number(company?.activeMonth ?? new Date().getMonth());
  return Math.max(0,Math.min(11,isNaN(m)?new Date().getMonth():m));
}
function saveManagementPeriod(y,m){
  y=Math.max(1,Number(y||new Date().getFullYear()));
  m=Math.max(0,Math.min(11,Number(m||0)));
  const {d,company}=current();
  if(company){
    const c=(d.companies||[]).find(x=>x.id===company.id);
    if(c){c.managementYear=y; c.activeMonth=m; c.updatedAt=new Date().toISOString(); save(d);}
  }
}
function isInManageYear(s){const dt=new Date(s.date); return dt.getFullYear()===getManageYear();}
function isInActiveExercise(s){const dt=new Date(s.date); return dt.getFullYear()===getManageYear() && dt.getMonth()===getActiveMonth();}
function exerciseKey(y=getManageYear(),m=getActiveMonth()){return String(y)+'-'+String(Number(m)+1).padStart(2,'0')}
function getExerciseState(y=getManageYear(),m=getActiveMonth()){const {company}=current(); const k=exerciseKey(y,m); return company?.exerciseLocks?.[k]||'open'}
function isExerciseLocked(y=getManageYear(),m=getActiveMonth()){return ['locked','closed'].includes(getExerciseState(y,m))}
function ensureActiveExerciseEditable(msg='Cet exercice est verrouillé ou clôturé. Consultation, impression et exportation seulement.'){if(isExerciseLocked()){alert(msg);return false}return true}
function isSaleExerciseLocked(s){const dt=new Date(s.date); return isExerciseLocked(dt.getFullYear(),dt.getMonth())}
function setActiveExerciseState(state){if(!requireAdmin()) return; const {d,company}=current(); const c=(d.companies||[]).find(x=>x.id===company.id); if(!c)return; c.exerciseLocks=c.exerciseLocks||{}; c.exerciseLocks[exerciseKey()]=state; c.updatedAt=new Date().toISOString(); save(d); renderDash('mois')}
function activeExerciseBadge(){const st=getExerciseState(); return st==='closed'?'🔒 Exercice clôturé':st==='locked'?'🔐 Exercice verrouillé':'✅ Exercice ouvert'}
function setManageYear(delta){if(!requireAdmin()) return; saveManagementPeriod(getManageYear()+Number(delta||0),getActiveMonth()); renderDash('mois')}
function applyManagementYear(){if(!requireAdmin()) return;const y=Math.max(1,Number($('#managementYear')?.value||new Date().getFullYear())); const m=Math.max(0,Math.min(11,Number($('#managementMonth')?.value||0))); saveManagementPeriod(y,m); alert('Année et mois de gestion appliqués à cette entreprise, sans affecter les autres entreprises.'); renderDash('mois')}
function openManagementMonth(i){if(!requireAdmin()) return; saveManagementPeriod(getManageYear(),i); renderDash('mois')}
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const CLOUD_KEY='global3_all';
let CLOUD_DATA=null;
let CLOUD_SESSION=null;
let CLOUD_SAVE_TIMER=null;
function defaultData(){return {companies:[],users:[{id:'super',companyId:null,name:'MEGA SERVICES DIABO',email:'mega@services.local',password:'admin123',role:'superadmin',status:'active'}],items:[],sales:[],payments:[],loginAttempts:{}}}
function normalizeData(d){d=d&&typeof d==='object'?d:{}; if(d.data&&typeof d.data==='object') d=d.data; const base=defaultData(); return Object.assign(base,d,{companies:Array.isArray(d.companies)?d.companies:[],users:Array.isArray(d.users)?d.users:base.users,items:Array.isArray(d.items)?d.items:[],sales:Array.isArray(d.sales)?d.sales:[],payments:Array.isArray(d.payments)?d.payments:[],loginAttempts:d.loginAttempts||{}})}
async function cloudLoadData(){const r=await fetch('/api/load?companyId='+encodeURIComponent(CLOUD_KEY),{cache:'no-store'}); if(!r.ok) throw new Error('Chargement cloud impossible: '+r.status); const j=await r.json().catch(()=>({})); CLOUD_DATA=normalizeData(j); return CLOUD_DATA;}
async function cloudSaveNow(d=CLOUD_DATA){if(!d) return; const r=await fetch('/api/save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({companyId:CLOUD_KEY,data:d})}); if(!r.ok) throw new Error('Sauvegarde cloud impossible: '+r.status);}
async function cloudLoadSession(){const r=await fetch('/api/session',{cache:'no-store'}); if(r.ok){const j=await r.json().catch(()=>({})); CLOUD_SESSION=j.session||null;} else CLOUD_SESSION=null; return CLOUD_SESSION;}
async function cloudSetSession(x){CLOUD_SESSION=x||null; try{await fetch('/api/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({session:CLOUD_SESSION})});}catch(e){console.warn('Session cloud non confirmée',e)}}
async function cloudClearSession(){CLOUD_SESSION=null; try{await fetch('/api/session',{method:'DELETE'});}catch(e){console.warn('Déconnexion cloud non confirmée',e)}}
async function cloudStart(){app.innerHTML='<div class="wrap"><div class="card" style="max-width:620px;margin:80px auto;text-align:center"><h1>GLOBAL 3</h1><p>Chargement des données en ligne...</p></div></div>'; try{await cloudLoadData(); await cloudLoadSession();}catch(e){CLOUD_DATA=defaultData(); console.error(e); app.innerHTML='<div class="wrap"><div class="card" style="max-width:720px;margin:80px auto"><h1>GLOBAL 3</h1><p>Impossible de charger le stockage en ligne. Vérifiez les liaisons Cloudflare KV/D1.</p><pre>'+esc(e.message)+'</pre><button onclick="cloudStart()">Réessayer</button></div></div>'; return;} render();}
function seed(){if(!CLOUD_DATA) CLOUD_DATA=defaultData(); return CLOUD_DATA}
function save(d){CLOUD_DATA=normalizeData(d); clearTimeout(CLOUD_SAVE_TIMER); CLOUD_SAVE_TIMER=setTimeout(()=>cloudSaveNow(CLOUD_DATA).catch(e=>{console.error(e); alert('Erreur sauvegarde cloud : '+e.message)}),250)}
function session(){return CLOUD_SESSION}
function setSession(x){cloudSetSession(x)}
function logout(){cloudClearSession().finally(()=>renderLogin())}
function current(){const d=seed(), s=session(); if(!s) return {d}; if(s.expiresAt && Date.now()>Number(s.expiresAt)){CLOUD_SESSION=null; cloudClearSession(); alert('Session caisse expirée. Veuillez vous reconnecter.'); return {d};} const user=d.users.find(u=>u.id===s.userId&&u.status==='active'); if(user?.role==='caisse' && !isCaisseInAllowedHours(user)){CLOUD_SESSION=null; cloudClearSession(); alert('Accès caisse bloqué : vous êtes hors de la plage horaire autorisée ('+caisseAllowedRangeLabel(user)+').'); return {d};} const company=user?.companyId?d.companies.find(c=>c.id===user.companyId):null; return {d,s,user,company}}
function caisseSessionMinutes(u){return Math.max(5,Number(u?.sessionMinutes||60));}
function normalizeHour(v,def){v=String(v||def||'').trim(); return /^([01]\d|2[0-3]):[0-5]\d$/.test(v)?v:def;}
function caisseStartTime(u){return normalizeHour(u?.caisseStartTime||u?.workStart,'07:00')}
function caisseEndTime(u){return normalizeHour(u?.caisseEndTime||u?.workEnd,'22:00')}
function minutesFromHHMM(v){const [h,m]=String(v||'00:00').split(':').map(Number); return h*60+m;}
function caisseAllowedRangeLabel(u){return caisseStartTime(u)+'–'+caisseEndTime(u)}
function isCaisseInAllowedHours(u,dt=new Date()){if(!u || u.role!=='caisse') return true; const start=minutesFromHHMM(caisseStartTime(u)), end=minutesFromHHMM(caisseEndTime(u)); const now=dt.getHours()*60+dt.getMinutes(); if(start===end) return true; return start<end ? (now>=start && now<=end) : (now>=start || now<=end);}
function sessionPayloadForUser(u){return {userId:u.id,loginAt:Date.now(),expiresAt:null};}
function loginAttemptsKey(email){return 'GLOBAL3_LOGIN_ATTEMPTS_'+String(email||'').toLowerCase();}
function getLoginAttempts(email){const d=seed(); d.loginAttempts=d.loginAttempts||{}; return Number(d.loginAttempts[String(email||'').toLowerCase()]||0);}
function resetLoginAttempts(email){const d=seed(); d.loginAttempts=d.loginAttempts||{}; delete d.loginAttempts[String(email||'').toLowerCase()]; save(d);}
function registerLoginFailure(email){const d=seed(); d.loginAttempts=d.loginAttempts||{}; const key=String(email||'').toLowerCase(); const attempts=Number(d.loginAttempts[key]||0)+1; d.loginAttempts[key]=attempts; const u=(d.users||[]).find(x=>String(x.email||'').toLowerCase()===key); if(attempts>=5 && u){u.status='blocked'; save(d); return {blocked:true,attempts};} save(d); return {blocked:false,attempts};}
function logCaisseAction(action,details=''){const {d,user,company}=current(); if(!user||user.role!=='caisse'||!company) return; d.caisseLogs=d.caisseLogs||[]; d.caisseLogs.push({id:id('log'),companyId:company.id,userId:user.id,userName:user.name||user.email,action,details,date:new Date().toISOString()}); if(d.caisseLogs.length>1000)d.caisseLogs=d.caisseLogs.slice(-1000); save(d);}
function caisseLogsTable(){const {d,company}=current(); const rows=(d.caisseLogs||[]).filter(x=>x.companyId===company.id).slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,100); return `<div class="superTableWrap"><table class="g2table"><tr><th>Date</th><th>Utilisateur caisse</th><th>Action</th><th>Détail</th></tr>${rows.map(r=>`<tr><td>${new Date(r.date).toLocaleString('fr-FR')}</td><td>${esc(r.userName||'')}</td><td>${esc(r.action||'')}</td><td>${esc(r.details||'')}</td></tr>`).join('')||'<tr><td colspan="4">Aucune action caisse enregistrée.</td></tr>'}</table></div>`}
function requireCaisseCanEditSale(s){if(isCaisse() && s && !getCurrentCompanyCartSales().some(x=>x.id===s.id)){alert('La caisse ne peut pas modifier une facture après validation.'); return false;} return true;}
function statusCompany(c){if(!c) return 'blocked'; if(['blocked','suspended'].includes(c.status)) return c.status; if(c.subscriptionEnd && c.subscriptionEnd < today()) return 'expired'; const code=planCode(c); return code||c.status||'FREE'}

const GLOBAL3_CGU_TEXT = String.raw`CONDITIONS GÉNÉRALES D’UTILISATION (CGU)
GLOBAL 3 — Plateforme Multi Entreprises
Développé par MEGA SERVICES SARL U
Dernière mise à jour : Mai 2026
________________________________________
1. PRÉSENTATION DE LA PLATEFORME
GLOBAL 3 est une plateforme numérique multi entreprises développée par MEGA SERVICES SARL U permettant aux entreprises, commerces, boutiques et prestataires de services de gérer leurs activités professionnelles.
La plateforme propose notamment :
- la gestion des ventes ;
- la gestion des produits ;
- la gestion des services ;
- la gestion des stocks ;
- la gestion des utilisateurs ;
- la génération de factures ;
- les rapports financiers ;
- la gestion des abonnements ;
- la marketplace intégrée ;
- les espaces administrateurs ;
- les outils d’impression et d’exportation PDF.
L’utilisation de la plateforme implique l’acceptation complète des présentes Conditions Générales d’Utilisation.
________________________________________
2. ACCÈS À LA PLATEFORME
L’accès à GLOBAL 3 est réservé aux utilisateurs disposant d’un compte valide.
Chaque entreprise inscrite dispose d’un espace indépendant et sécurisé.
L’utilisateur est responsable :
- de la confidentialité de ses identifiants ;
- des activités réalisées depuis son compte ;
- de la sécurité des appareils utilisés.
MEGA SERVICES SARL U se réserve le droit de suspendre ou bloquer tout compte en cas :
- d’activité frauduleuse ;
- de tentative de piratage ;
- d’utilisation abusive ;
- de non respect des présentes conditions.
________________________________________
3. ABONNEMENTS
GLOBAL 3 fonctionne avec plusieurs types d’abonnements.
PLAN FREE
Le plan gratuit est limité en fonctionnalités.
Restrictions possibles :
- limitation du nombre de produits ;
- limitation des catégories ;
- limitation des utilisateurs ;
- branding GLOBAL 3 visible.
PLAN BUSINESS ET AUTRES OFFRES
Les abonnements payants permettent d’accéder à des fonctionnalités avancées.
Chaque abonnement possède :
- une durée ;
- des limites éventuelles ;
- un statut d’activation ;
- une date d’expiration.
MEGA SERVICES SARL U peut modifier les offres ou les fonctionnalités afin d’améliorer le service.
________________________________________
4. RESPONSABILITÉ DE L’UTILISATEUR
L’utilisateur s’engage à :
- fournir des informations exactes ;
- utiliser la plateforme légalement ;
- respecter les lois fiscales et commerciales ;
- ne pas utiliser la plateforme pour des activités illicites.
L’utilisateur reste seul responsable :
- de ses ventes ;
- de ses factures ;
- de ses déclarations fiscales ;
- de ses contenus ;
- de ses données commerciales.
________________________________________
5. DISPONIBILITÉ DU SERVICE
MEGA SERVICES SARL U met tout en œuvre pour assurer le bon fonctionnement de GLOBAL 3.
Cependant, la société ne garantit pas :
- l’absence totale d’interruption ;
- l’absence de bug ;
- l’absence de maintenance ;
- la disponibilité permanente du service.
Des interruptions temporaires peuvent intervenir pour :
- maintenance ;
- mise à jour ;
- amélioration technique ;
- sécurité.
________________________________________
6. PROPRIÉTÉ INTELLECTUELLE
GLOBAL 3, son design, ses logos, ses modules, ses codes, ses interfaces et ses contenus sont la propriété exclusive de MEGA SERVICES SARL U.
Toute reproduction, modification, copie ou exploitation sans autorisation écrite est interdite.
________________________________________
7. DONNÉES ET SAUVEGARDE
L’utilisateur est responsable de la sauvegarde de ses données importantes.
MEGA SERVICES SARL U peut mettre en place des systèmes de sauvegarde automatique sans obligation de garantie absolue.
________________________________________
8. SUSPENSION ET RÉSILIATION
MEGA SERVICES SARL U peut suspendre un compte en cas :
- de non paiement ;
- d’utilisation frauduleuse ;
- de tentative de contournement du système ;
- de comportement abusif.
L’utilisateur peut demander la fermeture de son compte à tout moment.
________________________________________
9. LIMITATION DE RESPONSABILITÉ
MEGA SERVICES SARL U ne peut être tenue responsable :
- des pertes financières ;
- des erreurs de saisie ;
- des mauvaises décisions commerciales ;
- des interruptions réseau ;
- des pertes liées à des appareils tiers ;
- des actes réalisés par les utilisateurs.
________________________________________
10. MODIFICATION DES CONDITIONS
MEGA SERVICES SARL U se réserve le droit de modifier les présentes conditions à tout moment.
Les nouvelles conditions prennent effet dès leur publication sur la plateforme.
________________________________________
11. CONTACT
MEGA SERVICES SARL U Diabo — Côte d’Ivoire
Téléphone : +225 07 77 04 17 90 Email : megaservicediabo@gmail.com`;

const GLOBAL3_PRIVACY_TEXT = String.raw`POLITIQUE DE CONFIDENTIALITÉ
GLOBAL 3 — Plateforme Multi Entreprises
Dernière mise à jour : Mai 2026
________________________________________
1. INTRODUCTION
La présente Politique de Confidentialité explique comment MEGA SERVICES SARL U collecte, utilise et protège les informations des utilisateurs de la plateforme GLOBAL 3.
L’utilisation de GLOBAL 3 implique l’acceptation de cette politique.
________________________________________
2. DONNÉES COLLECTÉES
GLOBAL 3 peut collecter les informations suivantes :
Informations d’identification
- nom de l’entreprise ;
- nom du responsable ;
- téléphone ;
- email ;
- adresse ;
- RCCM ;
- compte contribuable.
Informations techniques
- adresse IP ;
- navigateur ;
- appareil utilisé ;
- données de connexion ;
- historique d’utilisation.
Données commerciales
- produits ;
- services ;
- ventes ;
- factures ;
- clients ;
- rapports.
________________________________________
3. UTILISATION DES DONNÉES
Les données collectées servent à :
- fournir les services ;
- améliorer la plateforme ;
- sécuriser les comptes ;
- générer les rapports ;
- assurer le support technique ;
- gérer les abonnements ;
- prévenir la fraude.
________________________________________
4. PROTECTION DES DONNÉES
MEGA SERVICES SARL U met en place des mesures de sécurité raisonnables afin de protéger les données des utilisateurs.
Cependant, aucun système informatique ne garantit une sécurité absolue.
________________________________________
5. PARTAGE DES DONNÉES
Les données des utilisateurs ne sont pas vendues.
Les informations peuvent être partagées uniquement :
- avec des prestataires techniques ;
- en cas d’obligation légale ;
- pour protéger la sécurité du système.
________________________________________
6. CONSERVATION DES DONNÉES
Les données peuvent être conservées pendant la durée nécessaire au fonctionnement du service et aux obligations légales.
________________________________________
7. DROITS DES UTILISATEURS
Les utilisateurs peuvent demander :
- l’accès à leurs données ;
- la correction des données ;
- la suppression des données ;
- la fermeture de leur compte.
Certaines données peuvent toutefois être conservées pour des raisons légales ou administratives.
________________________________________
8. COOKIES ET TECHNOLOGIES SIMILAIRES
GLOBAL 3 peut utiliser des cookies ou technologies similaires afin :
- d’améliorer l’expérience utilisateur ;
- de mémoriser certaines préférences ;
- d’assurer la sécurité des connexions.
________________________________________
9. RESPONSABILITÉ DES UTILISATEURS
Chaque utilisateur est responsable des données qu’il enregistre sur la plateforme.
L’utilisateur doit respecter les lois applicables relatives à la protection des données personnelles.
________________________________________
10. MODIFICATION DE LA POLITIQUE
MEGA SERVICES SARL U peut modifier la présente Politique de Confidentialité à tout moment.
Les modifications prennent effet dès leur publication.
________________________________________
11. CONTACT
Pour toute question concernant cette politique :
MEGA SERVICES SARL U Diabo — Côte d’Ivoire
Téléphone : +225 07 77 04 17 90 Email : megaservicediabo@gmail.com`;

function loginLegalHtml(){return `<div class="loginLegalNotice">En vous inscrivant sur GLOBAL3, vous confirmez que vous acceptez nos <button type="button" class="legalTextLink" onclick="openLegalPopup('cgu')">conditions d’utilisation</button> et que vous avez pris connaissance de notre <button type="button" class="legalTextLink" onclick="openLegalPopup('privacy')">politique de confidentialité</button>.</div>`}
function legalModalHtml(){return `<div id="legalPopup" class="legalPopup hidden" role="dialog" aria-modal="true" aria-labelledby="legalTitle"><div class="legalBackdrop" onclick="closeLegalPopup()"></div><div class="legalCard"><button type="button" class="legalClose" onclick="closeLegalPopup()">×</button><h2 id="legalTitle">Documents légaux GLOBAL 3</h2><pre id="legalText"></pre></div></div>`}
function openLegalPopup(type){const pop=document.querySelector('#legalPopup'), title=document.querySelector('#legalTitle'), text=document.querySelector('#legalText'); if(!pop||!title||!text)return; title.textContent=type==='privacy'?'Politique de confidentialité':'Conditions d’utilisation'; text.textContent=type==='privacy'?GLOBAL3_PRIVACY_TEXT:GLOBAL3_CGU_TEXT; pop.classList.remove('hidden')}
function closeLegalPopup(){document.querySelector('#legalPopup')?.classList.add('hidden')}

function renderLogin(){app.innerHTML=`<div class="loginPage">
  <div class="loginBox">
    <div class="loginLeft">
      <div class="logoG">G3</div>
      <h1>Connexion GLOBAL 3</h1>
      <p>Accès sécurisé pour protéger les entreprises, les ventes, les rapports, les stocks, les paramètres et les suppressions.</p>
      <p><b>Caisse :</b> vente uniquement, sans modification ni suppression.<br><b>Administrateur :</b> accès complet au compte entreprise.</p>
      <div class="dev">Développé par MEGA SERVICES SARL U</div>
      <button type="button" class="supportBtn supportLeftBtn" onclick="openSupportWhatsApp()">Support WhatsApp</button>
    </div>
    <div class="loginRight">
      <h2>Choisir un profil</h2>
      <p class="mutedDark">Connectez-vous selon votre responsabilité.</p>
      <div class="profileBtns">
        <button type="button" class="profile active" onclick="selectProfile(this,'caisse')">💰<span>La Caisse</span></button>
        <button type="button" class="profile" onclick="selectProfile(this,'admin')">👤<span>Administrateur</span></button>
      </div>
      <input id="loginRole" type="hidden" value="caisse">
      <label>Nom utilisateur / Email</label>
      <input id="loginEmail" placeholder="admin@entreprise.com">
      <label>Mot de passe</label>
      <input id="loginPass" type="password" placeholder="Entrer le mot de passe">
      <div class="loginActions loginActionsTwo">
        <button onclick="login()">Se connecter</button>
        <button class="btn2 darkBtn" onclick="openRegisterPopup()">Inscription</button>
      </div>
      <div class="forgotLine"><button type="button" class="legalTextLink" onclick="openForgotPasswordPopup()">Mot de passe oublié ?</button></div>
    </div>
  </div>
  ${loginLegalHtml()}
</div>
${legalModalHtml()}
<div id="registerModal" class="modal hidden">
  <div class="modalOverlay" onclick="closeRegisterPopup()"></div>
  <div class="modalCard">
    <button class="modalClose" onclick="closeRegisterPopup()">×</button>
    <h2>FICHE D’INSCRIPTION DES ENTREPRISES</h2>
    <p class="sub registerSub"><b>IDENTIFICATION DE L’ENTREPRISE</b><br><span>Remplissez correctement les champs. Tous les textes saisis restent visibles et lisibles.</span></p>
    <div class="grid two registerBusinessGrid">
      <label>Raison sociale<input id="cName" placeholder="EX/ MEGA SERVICES SARL U"></label>
      <label>Forme juridique<input id="cLegalForm" placeholder="EX/ SARL U"></label>
      <label>RCCM<input id="cRccm" placeholder="EX/ CI-BKE-2025-B-00000"></label>
      <label>Compte Contribuable<input id="cTaxAccount" placeholder="EX/ 0000000 A"></label>
      <label class="fullRow">Activité<input id="cActivity" placeholder="EX/ Informatique, impression, services numériques et transfert d’argent"></label>
      <label>Gérant<input id="cOwner" placeholder="EX/ Monsieur CESAR"></label>
      <label>Adresse<input id="cAddress" placeholder="EX/ Diabo, Côte d’Ivoire"></label>
      <label>Téléphone<input id="cPhone" placeholder="EX/ +225 XX XX XX XX XX"></label>
      <label>E-mail<input id="cEmail" placeholder="Email de connexion"></label>
      <label>Mot de passe admin<input id="cPass" type="password" placeholder="Mot de passe"></label>
      <label>Type de commerce<select id="cType"><option value="boutique">Vente de produits / Boutique</option><option value="service">Vente de services</option></select></label>
    </div>
    <button class="fullBtn" onclick="registerCompany()">Créer mon entreprise</button>
  </div>
</div>
<div id="forgotPasswordModal" class="modal hidden">
  <div class="modalOverlay" onclick="closeForgotPasswordPopup()"></div>
  <div class="modalCard">
    <button class="modalClose" onclick="closeForgotPasswordPopup()">×</button>
    <h2>Mot de passe oublié</h2>
    <p class="sub">Cette demande est transmise à l’administrateur principal de votre entreprise. Le Super Admin n’est pas réinitialisable ici.</p>
    <div class="grid two">
      <label>Profil concerné<select id="fpRole"><option value="caisse">Caisse</option><option value="admin">Administrateur</option></select></label>
      <label>Email / Identifiant<input id="fpEmail" placeholder="votre email de connexion"></label>
      <label>Téléphone ou contact<input id="fpPhone" placeholder="contact pour vérification"></label>
      <label>Motif<input id="fpReason" placeholder="ex: mot de passe oublié"></label>
    </div>
    <button class="fullBtn" onclick="requestPasswordReset()">Envoyer la demande</button>
  </div>
</div>`}
function selectProfile(btn,role){document.querySelectorAll('.profile').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const r=document.querySelector('#loginRole'); if(r) r.value=role; const e=document.querySelector('#loginEmail'); if(role==='superadmin'&&e) e.value='mega@services.local'}

function openSupportWhatsApp(){
  const msg=encodeURIComponent('Bonjour MEGA SERVICES, j’ai besoin d’assistance pour GLOBAL 3.');
  window.open('https://wa.me/2250777041790?text='+msg,'_blank');
}
function openRegisterPopup(){document.querySelector('#registerModal')?.classList.remove('hidden')}
function closeRegisterPopup(){document.querySelector('#registerModal')?.classList.add('hidden')}
function openForgotPasswordPopup(){document.querySelector('#forgotPasswordModal')?.classList.remove('hidden')}
function closeForgotPasswordPopup(){document.querySelector('#forgotPasswordModal')?.classList.add('hidden')}
function makeTempPassword(){return 'G3-'+Math.random().toString(36).slice(2,6).toUpperCase()+'-'+String(Math.floor(100+Math.random()*900));}
function requestPasswordReset(){
  const d=seed();
  const email=($('#fpEmail')?.value||'').trim().toLowerCase();
  const role=$('#fpRole')?.value||'caisse';
  const phone=($('#fpPhone')?.value||'').trim();
  const reason=($('#fpReason')?.value||'Mot de passe oublié').trim();
  if(!email) return alert('Veuillez saisir votre email / identifiant.');
  const u=(d.users||[]).find(x=>String(x.email||'').toLowerCase()===email);
  if(!u) return alert('Aucun compte trouvé avec cet email. Vérifiez l’identifiant.');
  if(u.role==='superadmin') return alert('Le mot de passe Super Admin ne peut pas être récupéré automatiquement. Utilisez le code maître sécurisé.');
  if(role==='caisse' && u.role!=='caisse') return alert('Ce compte n’est pas un profil Caisse. Sélectionnez le bon profil.');
  if(role==='admin' && u.role!=='admin') return alert('Ce compte n’est pas un profil Administrateur. Sélectionnez le bon profil.');
  d.passwordResetRequests=d.passwordResetRequests||[];
  const old=d.passwordResetRequests.find(r=>r.userId===u.id&&r.status==='pending');
  if(old) return alert('Une demande est déjà en attente pour ce compte. Contactez votre administrateur.');
  d.passwordResetRequests.push({id:id('rst'),companyId:u.companyId,userId:u.id,userName:u.name||'',email:u.email,role:u.role,phone,reason,status:'pending',createdAt:new Date().toISOString()});
  save(d);
  closeForgotPasswordPopup();
  alert(u.role==='admin' ? 'Demande envoyée. Le Super Admin GLOBAL3 pourra générer un mot de passe temporaire.' : 'Demande envoyée. Votre administrateur d’entreprise pourra générer un mot de passe temporaire dans Paramètres > Demandes de mot de passe oublié.');
}
function passwordResetRequestsBox(){
  const {d,company}=current();
  const rows=(d.passwordResetRequests||[]).filter(r=>r.companyId===company.id && r.role==='caisse').slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  return `<div class="superTableWrap"><table class="g2table"><tr><th>Date</th><th>Utilisateur</th><th>Profil</th><th>Contact</th><th>Motif</th><th>Statut</th><th>Action</th></tr>${rows.map(r=>`<tr><td>${new Date(r.createdAt).toLocaleString('fr-FR')}</td><td>${esc(r.userName||r.email)}<br><small>${esc(r.email||'')}</small></td><td>${esc(r.role||'')}</td><td>${esc(r.phone||'')}</td><td>${esc(r.reason||'')}</td><td>${esc(r.status||'')}</td><td class="actionCell">${r.status==='pending'?`<button onclick="resetPasswordRequestByAdmin('${r.id}')">Générer mot de passe</button>`:'<span class="saleBadge">traité</span>'}</td></tr>`).join('')||'<tr><td colspan="7">Aucune demande de mot de passe oublié.</td></tr>'}</table></div>`;
}
function resetPasswordRequestByAdmin(rid){
  if(!requireAdmin('Réservé à l’administrateur.')) return;
  const {d,company,user}=current();
  const r=(d.passwordResetRequests||[]).find(x=>x.id===rid&&x.companyId===company.id);
  if(!r) return alert('Demande introuvable.');
  const u=(d.users||[]).find(x=>x.id===r.userId&&x.companyId===company.id);
  if(!u||u.role!=='caisse') return alert('Compte non autorisé. L’administrateur peut réinitialiser uniquement un compte Caisse.');
  const temp=makeTempPassword();
  u.password=temp;
  u.status='active';
  u.mustChangePassword=true;
  r.status='done'; r.doneAt=new Date().toISOString(); r.doneBy=user?.id||'';
  resetLoginAttempts(u.email);
  save(d);
  alert('Mot de passe temporaire généré pour '+(u.name||u.email)+' :\n\n'+temp+'\n\nL’utilisateur devra le changer à la prochaine connexion.');
  renderDash('param');
}
function enforcePasswordChange(u){
  if(!u?.mustChangePassword) return true;
  const np=prompt('Mot de passe temporaire détecté. Saisissez un nouveau mot de passe personnel :');
  if(!np || np.length<4){alert('Mot de passe trop court. Connexion annulée.'); return false;}
  const d=seed(); const target=(d.users||[]).find(x=>x.id===u.id);
  if(target){target.password=np; target.mustChangePassword=false; save(d);}
  alert('Nouveau mot de passe enregistré.');
  return true;
}

function login(){
  const d=seed(), email=$('#loginEmail').value.trim().toLowerCase(), pass=$('#loginPass').value, selectedRole=$('#loginRole')?.value||'caisse';
  const existing=d.users.find(x=>String(x.email||'').toLowerCase()===email);
  if(existing && existing.status==='blocked') return alert('Ce compte est bloqué. Contactez l’administrateur.');
  const u=d.users.find(x=>String(x.email||'').toLowerCase()===email&&x.password===pass&&x.status==='active');
  if(!u){const r=registerLoginFailure(email); return alert(r.blocked?'Compte bloqué après 05 mauvaises tentatives. Contactez l’administrateur.':'Identifiants incorrects. Tentative '+r.attempts+'/5');}

  // Respect strict du profil choisi sur la page de connexion.
  // Un administrateur ne doit pas entrer par le profil Caisse, et une caisse ne doit pas entrer par le profil Administrateur.
  if(selectedRole==='caisse' && u.role!=='caisse'){
    return alert('Profil incorrect : ce compte n’est pas un compte CAISSE. Sélectionnez « Administrateur » pour ce compte.');
  }
  if(selectedRole==='admin' && !['admin','superadmin'].includes(u.role)){
    return alert('Profil incorrect : ce compte n’est pas un compte ADMINISTRATEUR. Sélectionnez « Caisse » pour ce compte.');
  }

  if(u.role==='caisse' && !isCaisseInAllowedHours(u)){
    return alert('Accès caisse refusé : ce compte est utilisable uniquement de '+caisseAllowedRangeLabel(u)+'. Contactez l’administrateur pour modifier la plage horaire.');
  }
  resetLoginAttempts(email);
  if(u.companyId){const c=d.companies.find(x=>x.id===u.companyId), st=statusCompany(c); if(['expired','blocked','suspended'].includes(st)) return renderExpired(c,st)}
  if(!enforcePasswordChange(u)) return;
  setSession(sessionPayloadForUser(u));
  if(u.role==='caisse') logCaisseAction('Connexion caisse','Session '+caisseSessionMinutes(u)+' min | Horaire autorisé '+caisseAllowedRangeLabel(u));
  render()
}
function registerCompany(){const d=seed(), name=$('#cName').value.trim(), legalForm=$('#cLegalForm')?.value.trim()||'', rccm=$('#cRccm')?.value.trim()||'', taxAccount=$('#cTaxAccount')?.value.trim()||'', activity=$('#cActivity')?.value.trim()||'', owner=$('#cOwner').value.trim(), address=$('#cAddress')?.value.trim()||'', phone=$('#cPhone').value.trim(), email=$('#cEmail').value.trim().toLowerCase(), pass=$('#cPass').value||'1234', type=$('#cType').value; if(!name||!email) return alert('Raison sociale et e-mail obligatoires'); if(d.users.some(u=>u.email.toLowerCase()===email)) return alert('Email déjà utilisé'); const cid=id('ent'), uid=id('usr'), start=today(), end=new Date(Date.now()+14*86400000).toISOString().slice(0,10); d.companies.push({id:cid,name,legalForm,rccm,taxAccount,activity,owner,address,phone,email,businessType:type,status:'FREE',planCode:'FREE',plan:'Plan gratuit — FREE',subscriptionStart:start,subscriptionEnd:new Date(Date.now()+30*86400000).toISOString().slice(0,10),createdAt:new Date().toISOString(),notes:'',shopSlug:slugify(name),shopBanner:'Boutique officielle',shopColor:'#024644'}); d.users.push({id:uid,companyId:cid,name:owner||'Administrateur principal',email,password:pass,role:'admin',status:'active',createdAt:new Date().toISOString(),mainAdmin:true}); save(d); setSession({userId:uid}); render()}
function renderExpired(c,st){app.innerHTML=`<div class="wrap"><div class="card" style="max-width:720px;margin:80px auto;text-align:center"><div class="brand">GLOBAL 3</div><h1>Abonnement ${esc(st)}</h1><p class="sub">L’accès de l’entreprise <b>${esc(c?.name)}</b> est actuellement ${esc(st)}. Contactez MEGA SERVICES DIABO pour renouveler ou réactiver l’abonnement.</p><p><b>+225 0777041790</b><br>megaservicediabo@gmail.com</p><button onclick="logout()">Retour connexion</button></div></div>`}
function render(){if(location.hash.startsWith('#boutique/')) return renderPublicShop(location.hash.split('/')[1]||''); const {user,company}=current(); if(!user) return renderLogin(); if(user.role==='superadmin') return renderSuper(); const st=statusCompany(company); if(['expired','blocked','suspended'].includes(st)) return renderExpired(company,st); renderDash('home')}

function printCompanyHeader(company){
  if(!company) return '';
  const type=(company.businessType||'').toUpperCase();
  const now=new Date();
  return `<div class="printCompanyHeader pdfModeleGlobal3">
    <div class="pchLeft">
      <div class="pchLogo">G3</div>
      <div class="pchDate">Date : ${now.toLocaleDateString('fr-FR')}<br>Heure : ${now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</div>
    </div>
    <table class="pchTable">
      <tr><td><b>Raison sociale :</b> ${esc(company.name||'')}</td><td><b>Forme juridique :</b> ${esc(company.legalForm||'')}</td><td><b>Type :</b> ${esc(type)}</td></tr>
      <tr><td><b>RCCM :</b> ${esc(company.rccm||'')}</td><td><b>Compte contribuable :</b> ${esc(company.taxAccount||'')}</td><td><b>Gérant :</b> ${esc(company.owner||'')}</td></tr>
      <tr><td><b>Activité :</b> ${esc(company.activity||company.businessType||'')}</td><td><b>Téléphone :</b> ${esc(company.phone||'')}</td><td><b>E-mail :</b> ${esc(company.email||'')}</td></tr>
      <tr><td><b>Adresse :</b> ${esc(company.address||'')}</td><td><b>Année de gestion :</b> ${getManageYear()}</td><td><b>Exercice actif :</b> ${monthsList[getActiveMonth()]} ${getManageYear()}</td></tr>
    </table>
  </div>`;
}

function isEnterpriseAdmin(){const {user}=current(); return user && user.role==='admin'}
function isCaisse(){const {user}=current(); return user && user.role==='caisse'}
function requireAdmin(msg='Accès réservé à l’administrateur entreprise.'){if(!isEnterpriseAdmin()){alert(msg); return false} return true}
function menu(active){
  const {user,company}=current();
  const labels={home:'⌂ Accueil',vente:'☰ Ventes',panier:'🧺 Panier',rapports:'▣ Rapports',contrats:'▣ Clients',marketplace:'🛍 Marketplace',stocks:'📦 Stocks',mois:'📅 12 mois',param:'⚙ Paramètres'};
  const freeAdmin=['home','vente','panier','rapports','stocks','mois','param'];
  const baseAdmin=planCode(company)==='FREE'?freeAdmin:['home','vente','panier','rapports',...(hasPlanFeature(company,'contracts')?['contrats']:[]),'stocks','mois','param'];
  const baseCaisse=['home','vente','panier','rapports'];
  const allowed=user?.role==='admin'?(hasPlanFeature(company,'marketplace')?[...baseAdmin,'marketplace']:baseAdmin):baseCaisse;
  return allowed.map(x=>`<button class="${active===x?'active':''}" onclick="show('${x}')">${labels[x]}</button>`).join('')
}
function shell(content,active='home'){
  const {user,company}=current();
  app.innerHTML=`<div class="g2app">
    <header class="g2topbar">
      <div class="g2brand"><div class="g2logo">G3</div><div><strong>GLOBAL 3</strong><span>MEGA SERVICES SARL U</span></div></div>
      <nav class="g2nav">${menu(active)}</nav>
      <div class="g2actions"><span class="pill">👤 ${esc(user.name||user.email)}</span>${user.role==='admin'?'<button class="accountLink" onclick="showAccountPage()">Mon compte</button>':''}<span class="pill light">${user.role==='admin'?'Administrateur':'Caisse'}</span><button onclick="logout()" class="logoutBtn">Déconnexion</button></div>
    </header>
    <main class="g2main">${printCompanyHeader(company)}<div class="companyLine"><b>${esc(company.name)}</b><span>${esc(company.plan)} — fin : ${esc(company.subscriptionEnd)}</span></div>${content}</main>
    <div class="syncBadge">🔄 Synchronisé</div><footer class="g2footer">© 2026 GLOBAL 3 - MEGA SERVICES SARL U. Tous droits réservés.</footer>
  </div>`
  if(active==='stocks') setTimeout(()=>toggleChargeField(),0);
}

function show(sec){
  if(sec==='marketplace') return showMarketplacePage();
  if(sec==='contrats'){const {company}=current(); if(!assertPlanFeature(company,'contracts','Clients sous contrat réservés aux plans BUSINESS et BUSINESS PLUS.')) return renderDash('home');}
  const {user}=current();
  const {company}=current(); const caisseAllowed=['home','vente','panier','rapports'];
  if(user?.role==='caisse' && !caisseAllowed.includes(sec)){alert('Accès non autorisé pour le compte caisse.'); return renderDash('home')}
  renderDash(sec)
}
function accountNav(active='info'){
  return `<div class="accountNavBanner">
    <button class="${active==='info'?'active':''}" onclick="showAccountPage()">Modifier informations entreprise</button>
    <button class="${active==='subscription'?'active':''}" onclick="showSubscriptionPage()">Mon abonnement</button>
    <button class="${active==='users'?'active':''}" onclick="showAccountUsersPage()">Comptes utilisateurs</button>
  </div>`;
}
function showAccountPage(){
  const {user,company}=current();
  if(user?.role!=='admin') return alert('Accès Mon compte réservé à l’administrateur entreprise.');
  if(!company) return render();
  const admin=user.role==='admin';
  shell(`<section class="section active"><div class="g2panel accountPanel"><div class="accountHead"><div><h2><span></span> Mon compte</h2><p class="sub">Espace entreprise : informations, abonnement et comptes utilisateurs.</p></div></div>${accountNav('info')}
  <div class="formCard accountForm"><h3>INFORMATION DE L’ENTREPRISE</h3><div class="grid two">
    <label>Raison sociale<input id="accName" value="${esc(company.name||'')}" ${admin?'':'disabled'}></label>
    <label>Forme juridique<input id="accLegalForm" value="${esc(company.legalForm||'')}" placeholder="EX/ SARL U" ${admin?'':'disabled'}></label>
    <label>RCCM<input id="accRccm" value="${esc(company.rccm||'')}" placeholder="EX/ CI-BKE-2025-B-00000" ${admin?'':'disabled'}></label>
    <label>Compte Contribuable<input id="accTaxAccount" value="${esc(company.taxAccount||'')}" placeholder="EX/ 0000000 A" ${admin?'':'disabled'}></label>
    <label class="fullRow">Activité<input id="accActivity" value="${esc(company.activity||company.businessType||'')}" placeholder="EX/ Informatique, impression, services numériques et transfert d’argent" ${admin?'':'disabled'}></label>
    <label>Gérant<input id="accOwner" value="${esc(company.owner||'')}" ${admin?'':'disabled'}></label>
    <label>Adresse<input id="accAddress" value="${esc(company.address||'')}" placeholder="EX/ Diabo, Côte d’Ivoire" ${admin?'':'disabled'}></label>
    <label>Téléphone<input id="accPhone" value="${esc(company.phone||'')}" ${admin?'':'disabled'}></label>
    <label>E-mail<input id="accEmail" value="${esc(company.email||'')}" ${admin?'':'disabled'}></label>
    <label>Type de commerce<select id="accType" ${admin?'':'disabled'}><option value="boutique" ${(company.businessType||'')==='boutique'?'selected':''}>Vente de produits / Boutique</option><option value="service" ${(company.businessType||'')==='service'?'selected':''}>Vente de services</option></select></label>
  </div>${admin?'<button class="fullBtn" onclick="saveCompanyInfo()">Enregistrer les informations de l’entreprise</button>':'<p class="notice">Modification réservée à l’administrateur principal.</p>'}</div>
  </div></section>`,'account');
}
function showAccountUsersPage(){
  const {d,user,company}=current();
  if(user?.role!=='admin') return alert('Accès Mon compte réservé à l’administrateur entreprise.');
  if(!company) return render();
  const admin=user.role==='admin';
  const users=(d.users||[]).filter(u=>u.companyId===company.id);
  shell(`<section class="section active"><div class="g2panel accountPanel"><div class="accountHead"><div><h2><span></span> Mon compte</h2><p class="sub">Gestion des comptes utilisateurs rattachés à cette entreprise.</p></div></div>${accountNav('users')}
  <div class="formCard"><h3>COMPTES UTILISATEURS</h3><p class="notice">Plan ${esc(planDef(company).statut)} : limite ${userLimitLabel(company)} utilisateur(s).</p>${admin?`<div class="grid four compactGrid"><input id="accNewName" placeholder="Nom utilisateur"><input id="accNewEmail" placeholder="Email"><input id="accNewPass" placeholder="Mot de passe"><select id="accNewRole" onchange="toggleNewCaisseHours('acc')"><option value="caisse">Caisse</option><option value="admin">Admin</option></select><span class="caisseHourFields accCaisseOnly"><input id="accNewStart" type="time" value="07:00" title="Heure début caisse"></span><span class="caisseHourFields accCaisseOnly"><input id="accNewEnd" type="time" value="22:00" title="Heure fin caisse"></span><button onclick="addAccountUser()">Ajouter utilisateur</button></div>`:''}${accountUsersTable(users,admin,user.id)}</div>
  </div></section>`,'account');
}
function saveCompanyInfo(){if(!requireAdmin()) return;const {d,company}=current(); const c=d.companies.find(x=>x.id===company.id); if(!c) return; c.name=$('#accName')?.value.trim()||c.name; c.legalForm=$('#accLegalForm')?.value.trim()||''; c.rccm=$('#accRccm')?.value.trim()||''; c.taxAccount=$('#accTaxAccount')?.value.trim()||''; c.activity=$('#accActivity')?.value.trim()||''; c.owner=$('#accOwner')?.value.trim()||''; c.address=$('#accAddress')?.value.trim()||''; c.phone=$('#accPhone')?.value.trim()||''; c.email=$('#accEmail')?.value.trim()||''; c.businessType=$('#accType')?.value||c.businessType; save(d); alert('Informations de l’entreprise mises à jour.'); showAccountPage();}
function accountUsersTable(users,admin,currentUserId){return `<div class="superTableWrap"><table class="g2table accountUsersTable"><tr><th>Nom</th><th>Email</th><th>Mot de passe</th><th>Rôle</th><th>Début caisse</th><th>Fin caisse</th><th>Statut</th><th>Action</th></tr>${users.map(u=>{const isCaisse=u.role==='caisse'; return `<tr><td><input id="auName_${u.id}" value="${esc(u.name||'')}" ${admin?'':'disabled'}></td><td><input id="auEmail_${u.id}" value="${esc(u.email||'')}" ${admin?'':'disabled'}></td><td><input id="auPass_${u.id}" value="${esc(u.password||'')}" ${admin?'':'disabled'}></td><td><select id="auRole_${u.id}" onchange="toggleRowCaisseHours('${u.id}')" ${admin?'':'disabled'}><option value="admin" ${u.role==='admin'?'selected':''}>Admin</option><option value="caisse" ${u.role==='caisse'?'selected':''}>Caisse</option></select></td><td class="caisseOnlyCell" id="auStartCell_${u.id}">${isCaisse?`<input id="auStart_${u.id}" type="time" value="${esc(caisseStartTime(u))}" ${admin?'':'disabled'}>`:''}</td><td class="caisseOnlyCell" id="auEndCell_${u.id}">${isCaisse?`<input id="auEnd_${u.id}" type="time" value="${esc(caisseEndTime(u))}" ${admin?'':'disabled'}>`:''}</td><td><select id="auStatus_${u.id}" ${admin?'':'disabled'}><option value="active" ${(u.status||'active')==='active'?'selected':''}>Actif</option><option value="blocked" ${u.status==='blocked'?'selected':''}>Bloqué</option></select></td><td class="actionCell">${admin?`<div class="rowActions"><button class="btn2" onclick="saveAccountUser('${u.id}')">Enregistrer</button>${u.id!==currentUserId?`<button class="danger" onclick="deleteAccountUser('${u.id}')">Supprimer</button>`:''}</div>`:'-'}</td></tr>`}).join('')||'<tr><td colspan="8">Aucun utilisateur enregistré.</td></tr>'}</table></div>`}

function toggleNewCaisseHours(prefix){const roleId=prefix==='acc'?'accNewRole':'uRole'; const role=$('#'+roleId)?.value||'caisse'; document.querySelectorAll('.'+prefix+'CaisseOnly').forEach(el=>{el.style.display=role==='caisse'?'':'none';});}
function toggleRowCaisseHours(uid){const role=$(`#auRole_${uid}`)?.value||'caisse'; const startCell=$(`#auStartCell_${uid}`), endCell=$(`#auEndCell_${uid}`); if(!startCell||!endCell) return; if(role==='caisse'){if(!startCell.querySelector('input')) startCell.innerHTML=`<input id="auStart_${uid}" type="time" value="07:00">`; if(!endCell.querySelector('input')) endCell.innerHTML=`<input id="auEnd_${uid}" type="time" value="22:00">`;}else{startCell.innerHTML=''; endCell.innerHTML='';}}
function saveAccountUser(uid){if(!requireAdmin()) return;const {d,company}=current(); const u=d.users.find(x=>x.id===uid&&x.companyId===company.id); if(!u) return alert('Utilisateur introuvable'); const email=$(`#auEmail_${uid}`)?.value.trim().toLowerCase()||''; if(!email) return alert('Email obligatoire'); if(d.users.some(x=>x.id!==uid&&x.email.toLowerCase()===email)) return alert('Cet email est déjà utilisé'); u.name=$(`#auName_${uid}`)?.value.trim()||u.name; u.email=email; u.password=$(`#auPass_${uid}`)?.value||u.password; u.role=$(`#auRole_${uid}`)?.value||u.role; u.sessionMinutes=0; u.caisseStartTime=u.role==='caisse'?normalizeHour($(`#auStart_${uid}`)?.value,'07:00'):''; u.caisseEndTime=u.role==='caisse'?normalizeHour($(`#auEnd_${uid}`)?.value,'22:00'):''; u.status=$(`#auStatus_${uid}`)?.value||'active'; save(d); alert('Utilisateur modifié.'); showAccountUsersPage();}
function deleteAccountUser(uid){if(!requireAdmin()) return;const {d,company}=current(); const us=d.users.filter(u=>u.companyId===company.id); if(us.length<=1) return alert('Impossible de supprimer le dernier utilisateur du compte.'); if(!confirm('Supprimer définitivement cet utilisateur et son accès ?')) return; d.users=d.users.filter(u=>u.id!==uid); save(d); showAccountUsersPage();}
function addAccountUser(){if(!requireAdmin()) return;const {d,company}=current(); if(!assertPlanFeature(company,'multi_users','Le multi-utilisateur est réservé aux plans BUSINESS et BUSINESS PLUS.')) return; if(!canCreateMoreUsers(company,d)) return alert('Limite utilisateurs atteinte pour le plan '+planDef(company).statut+' : '+userLimitLabel(company)+' utilisateur(s).'); const name=$('#accNewName')?.value.trim()||'', email=$('#accNewEmail')?.value.trim().toLowerCase()||'', pass=$('#accNewPass')?.value||'1234', role=$('#accNewRole')?.value||'caisse'; if(!name||!email) return alert('Nom et email obligatoires'); if(d.users.some(u=>u.email.toLowerCase()===email)) return alert('Email déjà utilisé'); d.users.push({id:id('usr'),companyId:company.id,name,email,password:pass,role,status:'active',sessionMinutes:0,caisseStartTime:role==='caisse'?normalizeHour($('#accNewStart')?.value,'07:00'):'',caisseEndTime:role==='caisse'?normalizeHour($('#accNewEnd')?.value,'22:00'):'',createdAt:new Date().toISOString()}); save(d); showAccountUsersPage();}

function quickCard(label,icon,target,cls){return `<button class="quickCard ${cls||''}" onclick="show('${target}')"><span>${icon}</span><b>${label}</b></button>`}
function renderDash(sec='home'){
  const {d,user,company}=current(), cid=company.id;
  const items=d.items.filter(i=>i.companyId===cid), sales=d.sales.filter(s=>s.companyId===cid), users=d.users.filter(u=>u.companyId===cid), clients=(d.clients||[]).filter(c=>c.companyId===cid), obligations=getObligations(d,cid);
  const manageYear=getManageYear(), activeMonth=getActiveMonth();
  const yearSales=sales.filter(isInManageYear), exerciseSales=sales.filter(isInActiveExercise);
  const clearedAt=getCartCutoffDate(d,cid);
  const cartSales=sales.filter(s=>!clearedAt || String(s.date||'')>clearedAt);
  const clientNames=[...new Set(yearSales.map(s=>s.client).filter(Boolean))];
  const ca=yearSales.reduce((a,b)=>a+b.total,0), charges=yearSales.reduce((a,b)=>a+(b.charges||0),0), profit=yearSales.reduce((a,b)=>a+b.profit,0);
  const exerciseCa=exerciseSales.reduce((a,b)=>a+Number(b.total||0),0), exerciseCharges=exerciseSales.reduce((a,b)=>a+Number(b.charges||0),0), exerciseProfit=exerciseSales.reduce((a,b)=>a+Number(b.profit||0),0);
  const todaySales=sales.filter(s=>String(s.date||'').slice(0,10)===today());
  const caDay=todaySales.reduce((a,b)=>a+b.total,0), profitDay=todaySales.reduce((a,b)=>a+b.profit,0);
  const admin=user.role==='admin';
  if(!admin && ['stocks','mois','param'].includes(sec)) sec='home';
  shell(`<section id="home" class="section ${sec==='home'?'active':''}">
    <div class="g2panel homeQuickPanel"><h2><span></span> Accès rapide</h2><div class="quickGrid homeQuickGrid">
      ${quickCard('Nouvelle commande','🛒','vente','green')}
      ${quickCard('Voir le panier','🧺','panier','blue')}
      ${quickCard('Rapport général','▤','rapports','gold')}
      ${quickCard('Clients contrat','📑','contrats','green')}
      ${quickCard('Marketplace','🛍','marketplace','cyan')}
      ${admin?quickCard('Paramètres','⚙️','param','purple'):''}
      ${admin?quickCard(company.businessType==='service'?'Stock services':'Stock boutique','📦','stocks','green'):''}
      ${admin?quickCard('Gestion 12 mois','📅','mois','gold'):''}
      ${admin?quickCard('Utilisateurs','👤','param','blue'):''}
    </div></div>
    <div class="homeBottomWrap">
      <div class="homeBottomGrid">
        <div class="g2panel homeSummaryPanel"><h2><span></span> Résumé du jour</h2>
          <div class="homeSummaryList">
            <div class="homeSummaryRow"><span class="homeIcon green">💼</span><b>Commandes</b><strong>${todaySales.length}</strong></div>
            <div class="homeSummaryRow"><span class="homeIcon blue">▤</span><b>Total ventes</b><strong>${money(caDay)}</strong></div>
            <div class="homeSummaryRow"><span class="homeIcon purple">🛒</span><b>Articles vendus</b><strong>${todaySales.reduce((a,b)=>a+Number(b.qty||0),0)}</strong></div>
          </div>
        </div>
        ${admin?`<div class="g2panel homeSummaryPanel"><h2><span></span> Résumé année ${manageYear}</h2>
          <div class="homeSummaryList">
            <div class="homeSummaryRow"><span class="homeIcon green">📦</span><b>Total ventes année</b><strong>${yearSales.length}</strong></div>
            <div class="homeSummaryRow"><span class="homeIcon blue">💰</span><b>CA total</b><strong>${money(ca)}</strong></div>
            <div class="homeSummaryRow"><span class="homeIcon purple">📈</span><b>Bénéfice total</b><strong>${money(profit)}</strong></div>
            <div class="homeSummaryRow"><span class="homeIcon gold">📑</span><b>Clients contrat</b><strong>${clientNames.length}</strong></div>
          </div>
        </div>`:''}
      </div>
      <div class="homeDateFooter">📅 Date : ${new Date().toLocaleDateString('fr-FR')} — Exercice actif : ${monthsList[activeMonth]} ${manageYear}</div>
    </div>
  </section>
  <section id="vente" class="section ${sec==='vente'?'active':''}"><div class="g2panel"><h2><span></span> Nouvelle commande / Vente</h2><div class="formCard salePro">
      <h3 class="formTitle">Type de client</h3>
      <div class="grid two">
        <select id="saleClientType" onchange="toggleSaleClientFields()"><option value="particulier">Client particulier</option><option value="contrat">Client sous contrat</option></select>
        <div id="saleClientParticulier" class="grid three fullRow compactGrid"><input id="saleClientName" placeholder="Nom du client"><input id="saleClientPhone" placeholder="Téléphone"><input id="saleClientAddress" placeholder="Adresse"></div>
        <div id="saleClientContrat" class="grid two fullRow compactGrid hidden"><select id="saleContractClient"><option value="">Choisir un client sous contrat</option>${clients.map(c=>`<option value="${c.id}">${esc(c.name)} — ${esc(c.phone||'')}</option>`).join('')}</select><button type="button" class="btn2" onclick="openClientContractPopup()">+ Ajouter nouveau client contrat</button></div>
      </div>
      <h3 class="formTitle">Nouvelle commande</h3>
      <p class="notice">Vous pouvez sélectionner un produit/service, l’ajouter au panier, puis revenir ajouter plusieurs autres lignes avant validation finale.</p>
      <div class="grid two saleCommandGrid">
        <div class="field fullRow"><label>1. Catégorie obligatoire</label><select id="saleCat" onchange="toggleSaleCategory()"><option value="">Choisir une catégorie enregistrée</option>${getCompanyCategoryRecords(d,cid).map(c=>`<option value="${esc(c.name)}" data-kind="${c.kind}">${esc(c.name)} — ${c.kind==='service'?'SERVICE':'PRODUIT'}</option>`).join('')}</select></div>
        <div id="serviceLookupMode" class="field fullRow hidden"><label id="saleLookupLabel">2. Sélection de l’élément</label><select id="saleServiceLookup" onchange="toggleSaleLookupMode()"><option value="code">Champ de code tapé</option><option value="list">Champ de liste déroulante</option></select><small id="saleLookupHelp">Après le choix d’une catégorie, l’utilisateur peut saisir le code ou sélectionner dans la liste complète des éléments enregistrés.</small></div>
        <div id="saleCodeBox" class="field fullRow"><label>Code tapé ou nom du produit/service</label><input id="saleCodeInput" list="saleCodeSuggestions" placeholder="Tapez le code exact OU le nom du produit/service" oninput="findSaleItemByCode()"><datalist id="saleCodeSuggestions"></datalist><small>Vous pouvez rechercher par code exact ou par nom. Dès qu’un seul élément correspond, les champs automatiques s’affichent.</small></div>
        <div id="serviceListBox" class="field fullRow hidden"><label id="saleListLabel">Liste déroulante des éléments enregistrés</label><input id="saleListSearch" placeholder="Rechercher par nom ou code" oninput="populateSaleItemList()"><select id="saleServiceSelect" onchange="findSaleItemBySelect()"><option value="">Choisir un élément enregistré</option></select><small id="saleListHelp">Tapez le nom ou le code pour filtrer la liste, puis choisissez l’élément.</small></div>
        <input id="saleMode" type="hidden" value="">
        <input id="saleItem" type="hidden"><input id="saleClient" type="hidden">
        <div id="saleAutoFields" class="grid two fullRow hidden saleAutoBox">
          <label>Nom de l’élément<input id="saleName" placeholder="Nom de l’élément" readonly></label>
          <label>Choix du service<input id="saleChoiceInfo" placeholder="Ex : DEPOT / EBAS2R5 / stock" readonly></label>
          <label>Détail Catégorie service<input id="saleDetail" placeholder="Détail catégorie service" readonly></label>
          <label>Prix du service<input id="salePrice" type="number" min="0" placeholder="Prix du service" readonly oninput="updateSaleAmount()"></label>
          <label id="saleStockWrap">Stock disponible<input id="saleStock" placeholder="Stock disponible" readonly></label>
          <label>Quantité<input id="saleQty" type="number" value="1" min="1" placeholder="Quantité" oninput="updateSaleAmount()"></label>
          <label>Frais de service<input id="saleServiceFee" type="number" value="0" min="0" placeholder="Frais de service" oninput="updateSaleAmount()"></label>
          <label>Valeur vendue<input id="saleAmount" type="number" min="0" placeholder="Frais de service + Prix du service" readonly></label>
          <label class="fullRow">Note / observation facultative<textarea id="saleNote" rows="2" placeholder="Ex : urgence, remise accordée, précision client..."></textarea></label>
          <div class="fullRow saleAddActions"><button onclick="addSale()">Ajouter au panier</button><button type="button" class="btn2" onclick="renderDash('panier')">Voir le panier</button></div>
        </div>
      </div>
    </div></div>
    <div id="clientContractModal" class="modal hidden"><div class="modalOverlay" onclick="closeClientContractPopup()"></div><div class="modalCard"><button class="modalClose" onclick="closeClientContractPopup()">×</button><h2>Fiche d’enregistrement client sous contrat</h2><p class="sub">Enregistrer un nouveau client sous contrat sans quitter la vente.</p><div class="grid two"><input id="ccNamePopup" placeholder="Nom du client contrat"><input id="ccPhonePopup" placeholder="Téléphone"><select id="ccModePopup"><option value="MENSUELLE">MENSUELLE</option><option value="FIN DE MOIS">FIN DE MOIS</option><option value="AVANCE">AVANCE</option></select><input id="ccRemisePopup" type="number" value="0" placeholder="Remise %"><input id="ccObsPopup" class="fullRow" placeholder="Observation"></div><button class="fullBtn" onclick="addContractClientFromSale()">Enregistrer le client contrat</button></div></div>
  </section>
  <section id="panier" class="section ${sec==='panier'?'active':''}"><div class="g2panel panierPanel"><h2><span></span> Panier de commande</h2><p class="sub">Retirez un article, ajoutez d’autres services ou validez la commande.</p>${panierClient(cartSales)}</div></section>
  <section id="stocks" class="section printable ${sec==='stocks'?'active':''}"><div class="g2panel stockPanel"><h2><span></span> Ajouter / modifier un produit ou service</h2><p class="sub">Ajoutez, modifiez, approvisionnez ou retirez des produits et services de l’entreprise.</p>${admin?stockForm(company):'<p class="notice">Accès caisse : modification bloquée.</p>'}</div><div class="g2panel stockListPanel"><div class="stockListHeader"><h2><span></span> Liste des produits et services</h2><button class="darkBtn no-print" onclick="openStockPdfPage()">Imprimer le stock</button></div><div class="stockFilters"><label>Recherche produit<input id="stockSearch" placeholder="Rechercher par code, nom ou catégorie" oninput="filterStockTable()"></label><label>Filtre<select id="stockFilter" onchange="filterStockTable()"><option value="">Tous les produits</option><option value="dispo">Disponibles</option><option value="alerte">Stock alerte</option></select></label></div>${itemsTable(admin?items:[],admin)}</div></section>
  <section id="rapports" class="section printable ${sec==='rapports'?'active':''}"><div class="g2panel"><div class="reportActions"><button onclick="renderDash('rapports')">Actualiser le rapport</button><button onclick="openServiceReportPdfPage()">Imprimer / PDF</button>${admin?'<button onclick="showBilan()">Rapport bilan détaillé</button>':''}</div><div class="reportBox"><h1>RAPPORT GÉNÉRAL DÉTAILLÉ DES SERVICES VENDUS</h1><h3>${esc(company.name)} — GLOBAL 3 — Exercice actif : ${monthsList[activeMonth]} ${manageYear}</h3>${serviceReport(items,exerciseSales,admin)}<div class="totalLine">TOTAL EXERCICE ${monthsList[activeMonth]} ${manageYear} : ${money(exerciseCa)}${admin?' | Bénéfice : '+money(exerciseProfit):''}</div></div></div></section>
  <section id="contrats" class="section ${sec==='contrats'?'active':''}"><div class="g2panel"><h2><span></span> Clients sous contrat</h2>${hasPlanFeature(company,'contracts')?`<p class="sub">Chaque administrateur peut créer, modifier ou supprimer ses clients contrat.</p>${clientContractForm()}${clientContractList(clients,admin)}<div class="reportBox slim"><h1>CONSOMMATION CLIENTS SOUS CONTRAT</h1><h3>Exercice actif : ${monthsList[activeMonth]} ${manageYear}</h3>${clientTable(exerciseSales)}</div>`:'<p class="notice">Accès non autorisé avec le plan FREE. Activez BUSINESS ou BUSINESS PLUS.</p>'}</div></section>
  <section id="mois" class="section ${sec==='mois'?'active':''}"><div class="g2panel yearManagePanel"><h2><span></span> Année de gestion administrateur</h2><div class="notice"><b>Année et mois appliqués uniquement à cette entreprise : ${manageYear} — Exercice actif : ${monthsList[activeMonth]} ${manageYear} — ${activeExerciseBadge()}</b></div><div class="yearControlBar"><button class="btn2" onclick="setManageYear(-1)">← Année précédente</button><label>Année de gestion<input id="managementYear" type="number" min="1" value="${manageYear}" placeholder="Ex: 2026"></label><label>Mois actif<select id="managementMonth">${monthsList.map((m,i)=>`<option value="${i}" ${i===activeMonth?'selected':''}>${m}</option>`).join('')}</select></label><button onclick="applyManagementYear()">Appliquer</button><button class="btn2" onclick="setManageYear(1)">Année suivante →</button></div><p class="sub">Quand vous cliquez sur Appliquer, l’année et l’exercice actif deviennent la référence de toute l’entreprise : rapports, consommations, bilans et impressions.</p><div class="reportActions no-print"><button onclick="openYearManagementPdfPage()">Imprimer l’exercice / PDF</button><button class="btn2" onclick="renderDash('rapports')">Voir les rapports de l’exercice</button><button class="btn2" onclick="setActiveExerciseState('open')">Ouvrir l’exercice</button><button class="darkBtn" onclick="setActiveExerciseState('locked')">Verrouiller</button><button class="danger" onclick="setActiveExerciseState('closed')">Clôturer</button></div></div><div class="g2panel"><div class="reportBox slim yearlyReport"><h1>TABLEAU DE GESTION SUR 12 MOIS</h1><h3>${esc(company.name)} — Année ${manageYear}</h3>${monthsGrid(admin?sales:[], admin?obligations:[])}</div></div></section>
  <section id="param" class="section ${sec==='param'?'active':''}"><div class="g2panel"><h2><span></span> Paramètres — Base de calcul des charges</h2><p class="sub">Liste complète des produits et services. Les pourcentages servent automatiquement au calcul des rapports.</p><div class="reportActions"><button onclick="saveChargePercentages()">Enregistrer les pourcentages</button><button onclick="renderDash('param')">Actualiser la liste</button><button onclick="showFichePaiement()">Créer fiche de paiement</button></div><div class="notice"><b>Exercice actif :</b> ${monthsList[activeMonth]} ${manageYear}</div>${chargesBase(admin?items:[])}</div><div class="g2panel"><h2><span></span> Obligations mensuelles</h2><p class="sub">Chaque administrateur peut ajouter ou supprimer ses obligations mensuelles.</p>${admin?obligationForm():''}${obligationsBox(admin?exerciseProfit:0,admin?obligations:[],admin)}</div><div class="g2panel"><h2><span></span> Utilisateurs internes</h2><p class="notice">Limite du plan : ${userLimitLabel(company)} utilisateur(s).</p>${admin?`<div class="formCard"><div class="grid three"><input id="uName" placeholder="Nom"><input id="uEmail" placeholder="Email"><input id="uPass" placeholder="Mot de passe"><select id="uRole" onchange="toggleNewCaisseHours('u')"><option value="caisse">Caisse</option><option value="admin">Admin</option></select><span class="caisseHourFields uCaisseOnly"><input id="uStart" type="time" value="07:00" title="Heure début caisse"></span><span class="caisseHourFields uCaisseOnly"><input id="uEnd" type="time" value="22:00" title="Heure fin caisse"></span><button onclick="addUser()">Créer utilisateur</button></div></div>`:'<p class="notice">Réservé admin.</p>'}${usersTable(users,admin)}</div><div class="g2panel"><h2><span></span> Journal automatique des actions caisse</h2><p class="sub">Historique sécurisé des connexions, ventes, validations, impressions et actions sensibles des comptes caisse.</p>${admin?caisseLogsTable():'<p class="notice">Réservé admin.</p>'}</div><div class="g2panel"><h2><span></span> Demandes de mot de passe oublié</h2><p class="sub">Règle de sécurité : l’administrateur d’entreprise peut réinitialiser uniquement les comptes Caisse. Les comptes Administrateur sont réinitialisés par le Super Admin GLOBAL3.</p>${admin?passwordResetRequestsBox():'<p class="notice">Réservé admin.</p>'}</div></section>`,sec)
}
function stockForm(company){
 const {d}=current(), catRecords=getCompanyCategoryRecords(d,company.id);
 const catOptions='<option value="">Sélectionner obligatoirement une catégorie enregistrée</option>'+catRecords.map(c=>`<option value="${esc(c.name)}" data-kind="${c.kind}">${esc(c.name)} — ${c.kind==='service'?'Catégorie service':'Catégorie produit'}</option>`).join('');
 return `<div class="categoryManager"><h3>Catégories utiles pour cette entreprise</h3><p class="sub">Ajoutez d’abord vos catégories. Ensuite, l’enregistrement d’un élément commence obligatoirement par le choix d’une catégorie produit ou service.</p>${planCode(company)==='FREE'?'<p class="notice"><b>Plan FREE :</b> 1 seule catégorie autorisée et 5 produits OU 5 services maximum.</p>':''}<div class="grid three"><input id="customCatName" placeholder="Nom de la catégorie"><select id="customCatKind"><option value="boutique">Catégorie PRODUIT</option><option value="service">Catégorie SERVICE</option></select><button onclick="addCustomCategory()">Ajouter la catégorie</button></div><div class="categoryChips">${catRecords.map(c=>`<span class="catChip">${esc(c.name)} <small>${c.kind==='service'?'SERVICE':'PRODUIT'}</small><button title="Modifier la catégorie" onclick="editCategory('${esc(c.name).replace(/'/g,'&#39;')}')">✎</button><button title="Supprimer la catégorie" onclick="deleteCategory('${esc(c.name).replace(/'/g,'&#39;')}')">×</button></span>`).join('')||'<em>Aucune catégorie enregistrée. Ajoutez une catégorie produit ou service avant d’enregistrer un élément.</em>'}</div></div>
 <input id="pEdit" type="hidden"><input id="pType" type="hidden" value=""><div class="stockForm"><div class="field fullRow"><label>1. Catégorie obligatoire</label><select id="pCat" required onchange="toggleChargeField()">${catOptions}</select><small>Les autres champs s’affichent automatiquement selon le type de catégorie choisi.</small></div><div class="field itemField"><label>Code produit/service</label><input id="pCode" maxlength="7" pattern="[A-Za-z0-9]{7}" value="${uniqueItemCode(d,company.id)}" readonly><small>7 caractères, chiffres et lettres, sans espace.</small></div><div class="field itemField"><label>Nom de l’élément</label><input id="pName" placeholder="Nom du produit ou service"></div><div class="field itemField stockTypeOnly"><label>Type de stock</label><select id="pStockType" onchange="toggleStockQuantityField()"><option value="limited">Stock limité — respecter la quantité</option><option value="unlimited">Stock illimité — vente sans contrôle de stock</option></select><small>La quantité s’affiche uniquement pour un stock limité.</small></div><div class="field itemField stockOnly stockQtyOnly"><label>Quantité</label><input id="pStock" type="number" value="0"></div><div class="field itemField stockOnly"><label>Prix d’achat unitaire</label><input id="pBuy" type="number" placeholder="FCFA" oninput="updateAutoProductCharge()"></div><div class="field itemField stockOnly"><label>Prix de vente unitaire</label><input id="pSell" type="number" placeholder="FCFA" oninput="updateAutoProductCharge()"></div><div class="field itemField stockOnly"><label>Seuil d’alerte</label><input id="pAlert" type="number" value="5"></div><div class="field itemField serviceOnly" id="serviceDetailField" style="display:none"><label>Détail service</label><input id="pDetail" placeholder="Description courte du service"></div><div class="field itemField serviceOnly" id="servicePriceField" style="display:none"><label>Prix du service indicatif</label><input id="pServicePrice" type="number" placeholder="FCFA"></div><div class="field itemField chargeField" id="chargeField"><label>Charges service (%)</label><input id="pCharge" type="number" min="0" max="100" value="30"><small id="chargeHelp">Produit : automatique. Service : manuel.</small></div><div class="stockButtons itemField"><button onclick="addItem()">Enregistrer l’élément</button><button class="btn2" onclick="clearItemForm()">Vider le formulaire</button><button class="darkBtn" onclick="openStockPdfPage()">Imprimer la liste</button></div></div>`}

function itemsTable(items,admin=false){return `<div class="reportBox slim stockReport"><h1>LISTE DES CATÉGORIES, PRODUITS ET SERVICES</h1><h3>GLOBAL 3</h3><table class="g2table stockTable"><tr><th>Code</th><th>Élément</th><th>Catégorie</th><th>Type</th><th>Qté</th><th>Achat U.</th><th>Vente / Prix</th><th>Charges %</th><th>Statut</th><th>Action</th></tr>${items.map(i=>{const boutique=isBoutiqueItem(i); const st=boutique?(i.stockType==='unlimited'?'Illimité':(Number(i.stock||0)<=Number(i.alert||5)?'Alerte':'Disponible')):'Service'; return `<tr data-search="${esc((i.code+' '+i.name+' '+i.cat).toLowerCase())}" data-status="${(st==='Disponible'||st==='Illimité')?'dispo':st==='Alerte'?'alerte':'service'}"><td>${esc(i.code)}</td><td>${esc(i.name)}</td><td>${esc(i.cat)}</td><td>${boutique?'Produit':'Service'}</td><td>${boutique?(i.stockType==='unlimited'?'Illimité':Number(i.stock||0)):'-'}</td><td>${boutique?money(i.buy):'-'}</td><td>${money(i.sell)}</td><td>${boutique?autoBoutiqueChargePercent(i):Number(i.charge||0)}%</td><td><span class="stockStatus ${(st==='Disponible'||st==='Illimité')?'ok':st==='Alerte'?'warn':'ok'}">${st}</span></td><td class="actionCell">${admin?`<div class="actionBtns"><button class="btn2" onclick="editItem('${i.id}')">✎ Modifier</button><button class="danger" onclick="deleteItem('${i.id}')">🗑 Supprimer</button></div>`:'-'}</td></tr>`}).join('')||'<tr><td colspan="10">Aucune catégorie/élément enregistré.</td></tr>'}</table></div>`}
function salesTable(sales){return `<table class="g2table"><tr><th>Date</th><th>Client</th><th>Désignation</th><th>Qté</th><th>Prix unitaire</th><th>Total</th><th>Bénéfice</th></tr>${sales.map(s=>`<tr><td>${new Date(s.date).toLocaleString('fr-FR')}</td><td>${esc(s.client||'-')}</td><td>${esc(s.name)}</td><td>${s.qty}</td><td>${money(s.unit||0)}</td><td>${money(s.total)}</td><td>${money(s.profit)}</td></tr>`).join('')||'<tr><td colspan="7">Aucune vente enregistrée.</td></tr>'}</table>`}
function panierClient(sales){
  const total=sales.reduce((a,b)=>a+(Number(b.total)||0),0);
  const lastClient=[...sales].reverse().find(s=>s.client)?.client || 'Non précisé';
  return `<div class="cartBox"><h1>PANIER CLIENT</h1><h3>Client : ${esc(lastClient)}</h3><table class="cartTable"><tr><th>N°</th><th>Date</th><th>Service / Produit</th><th>Détail</th><th>Qté</th><th>Frais service</th><th>Montant</th><th>Action</th></tr>${sales.map((s,i)=>`<tr><td>${i+1}</td><td>${new Date(s.date).toLocaleDateString('fr-FR')}</td><td>${esc(s.name)}</td><td>${esc(s.note||s.client||'Commande simple')}</td><td>${s.qty}</td><td>${money(s.serviceFee||0)}</td><td>${money(s.total)}</td><td><div class="rowActions"><button class="btn2" onclick="openEditCartLine('${s.id}')">Modifier</button><button class="miniDanger" onclick="deleteSale('${s.id}')">Retirer</button></div></td></tr>`).join('')||'<tr><td colspan="8" class="emptyCart">Panier vide.</td></tr>'}</table><div class="cartTotal">Total panier : ${money(total)}</div></div><div class="cartActions"><button onclick="show('vente')" class="cartAdd">Ajouter d’autres services</button><button onclick="validateCart()" class="cartValidate">Valider la commande</button><button onclick="emptyCart()" class="cartClear">Vider le panier</button></div>`
}
function openEditCartLine(sid){
  const {d,company}=current();
  const s=(d.sales||[]).find(x=>x.companyId===company.id&&x.id===sid);
  if(!s) return alert('Ligne introuvable');
  if(!requireCaisseCanEditSale(s)) return;
  const isService=Number(s.serviceFee||0)>0 || !s.itemCode;
  const html=`<div class="modalBackdrop" onclick="closeEditCartLine(event)"><div class="editSaleModal" onclick="event.stopPropagation()"><h2>Modifier l’article du panier</h2><p class="sub"><b>${esc(s.name)}</b><br>N° ${esc(s.id)}</p><div class="grid two"><label>Quantité<input id="cartEditQty" type="number" min="1" value="${Number(s.qty||1)}"></label><label>Prix unitaire<input id="cartEditUnit" type="number" min="0" value="${Number(s.unit||0)}"></label><label>Frais de service<input id="cartEditFee" type="number" min="0" value="${Number(s.serviceFee||0)}" ${isService?'':'readonly'}></label><label>Client<input id="cartEditClient" value="${esc(s.client||'')}"></label><label class="fullRow">Note / observation<textarea id="cartEditNote" rows="2">${esc(s.note||'')}</textarea></label></div><div class="modalActions"><button onclick="saveEditCartLine('${sid}')">Enregistrer</button><button class="danger" onclick="document.querySelector('.modalBackdrop')?.remove()">Fermer</button></div></div></div>`;
  document.body.insertAdjacentHTML('beforeend',html);
}
function closeEditCartLine(e){ if(e&&e.target&&e.target.classList.contains('modalBackdrop')) e.target.remove(); }
function saveEditCartLine(sid){
  const {d,company}=current();
  const s=(d.sales||[]).find(x=>x.companyId===company.id&&x.id===sid);
  if(!s) return alert('Ligne introuvable');
  if(!requireCaisseCanEditSale(s)) return;
  if(isSaleExerciseLocked(s)) return alert('Cet exercice est verrouillé ou clôturé. Modification impossible.');
  const oldQty=Number(s.qty||1), qty=Math.max(1,Number($('#cartEditQty')?.value||1));
  const unit=Math.max(0,Number($('#cartEditUnit')?.value||0));
  const fee=Math.max(0,Number($('#cartEditFee')?.value||0));
  const item=(d.items||[]).find(i=>i.companyId===company.id&&i.id===s.itemId);
  if(item&&isBoutiqueItem(item)){
    const available=Number(item.stock||0)+oldQty;
    if(qty>available) return alert('Stock insuffisant pour cette modification.');
    item.stock=available-qty;
  }
  s.qty=qty; s.unit=unit; s.serviceFee=fee; s.total=(qty*unit)+fee; s.client=$('#cartEditClient')?.value||s.client; s.note=$('#cartEditNote')?.value||s.note||'';
  if(item){ s.charges=isBoutiqueItem(item)?Number(item.buy||0)*qty:(qty*unit)*(Number(item.charge||0)/100); }
  s.profit=Number(s.total||0)-Number(s.charges||0);
  save(d); document.querySelector('.modalBackdrop')?.remove(); renderDash('panier');
}
function deleteSale(sid){const {d,company}=current(); const s=(d.sales||[]).find(x=>x.companyId===company.id&&x.id===sid); if(!requireCaisseCanEditSale(s)) return; if(s&&isSaleExerciseLocked(s)) return alert('Cet exercice est verrouillé ou clôturé. Suppression impossible.'); d.sales=d.sales.filter(s=>!(s.companyId===company.id&&s.id===sid)); save(d); renderDash('panier')}
function deleteSaleFromReport(sid){if(!requireAdmin('La caisse ne peut pas supprimer une vente dans l’historique général.')) return;const {d,company}=current(); const s=(d.sales||[]).find(x=>x.companyId===company.id&&x.id===sid); if(s&&isSaleExerciseLocked(s)) return alert('Cet exercice est verrouillé ou clôturé. Suppression impossible.'); if(!confirm('Supprimer définitivement cette vente du rapport ?')) return; d.sales=d.sales.filter(s=>!(s.companyId===company.id&&s.id===sid)); save(d); renderDash('rapports')}
function clearSalesHistory(){if(!requireAdmin('La caisse ne peut pas supprimer l’historique général.')) return;if(!ensureActiveExerciseEditable()) return;const {d,company}=current(); const total=(d.sales||[]).filter(s=>s.companyId===company.id).length; if(!total) return alert('Aucune vente enregistrée à supprimer.'); if(!confirm('Attention : cette action va supprimer définitivement toutes les ventes enregistrées de cette entreprise. Continuer ?')) return; d.sales=(d.sales||[]).filter(s=>s.companyId!==company.id); d.cartClearedAt=d.cartClearedAt||{}; d.cartClearedAt[company.id]=new Date().toISOString(); save(d); alert('Historique des ventes vidé avec succès.'); renderDash('rapports')}

function freeWatermark(company){return planCode(company)==='FREE'?'<div class="global3Watermark">GLOBAL 3</div>':''}


/* Correctif impression PDF facture/reçu : ouverture dans une vraie page A4 imprimable */
function invoicePrintStyles(){return `
@page{size:A4 portrait;margin:0}
*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;font-family:Arial,Helvetica,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}.printToolbar{position:fixed;top:12px;right:12px;z-index:50;display:flex;gap:8px}.printToolbar button{border:0;border-radius:12px;padding:12px 16px;font-weight:900;cursor:pointer;background:#00625d;color:#fff}.printToolbar button:first-child{background:#e1a500;color:#062b29}.invoiceA4{position:relative;width:210mm;height:297mm;margin:0 auto;background:#fff;overflow:hidden;padding:7mm 8mm 17mm}.invoiceOnePageHeader{display:grid;grid-template-columns:34mm 1fr 1fr 1fr;gap:5mm;align-items:start;margin:0 0 5.5mm}.invoiceLogoBlock{text-align:center}.invoiceLogoG3{width:22mm;height:22mm;margin:0 auto 3mm;border:1mm solid #08928b;border-radius:3.5mm;display:flex;align-items:center;justify-content:center;font-size:11mm;font-weight:1000;color:#08928b;line-height:1}.invoiceLogoBlock small{font-size:2.45mm;line-height:1.15}.invoiceHeadCol{border-left:.25mm solid #d6d6d6;padding-left:3mm;min-height:23mm}.invoiceHeadCol p{margin:0 0 1.35mm;font-size:2.85mm;line-height:1.15}.invoiceHeadCol b{font-weight:1000;color:#000}.invoiceTopLine{height:.55mm;background:#009688;margin:0 0 8mm}.premiumInvoiceTitle{display:flex;gap:10mm;align-items:center;justify-content:center;margin:0 0 1mm}.premiumInvoiceTitle h1{font-size:8.3mm;line-height:1;color:#004a48;margin:0;letter-spacing:.01em}.goldSide{width:22mm;height:4mm;border-top:.65mm solid #d49b08;border-left:4mm solid transparent;border-right:4mm solid transparent}.invoiceBadge{position:relative;display:block;width:max-content;margin:1.5mm auto 8mm;padding:1.8mm 12mm;background:#004a48;color:#fff;border-radius:1.2mm;font-size:3.7mm;font-weight:900;line-height:1}.invoiceBadge:before,.invoiceBadge:after{content:"";position:absolute;border-left:.75mm solid #d49b08;border-right:.75mm solid #d49b08;height:5mm;width:3mm;top:.45mm}.invoiceBadge:before{left:-7mm}.invoiceBadge:after{right:-7mm}.premiumClientBox{display:grid;grid-template-columns:43% 57%;border:.35mm solid #7d9795;border-radius:2mm;margin:0 0 7mm;overflow:hidden}.premiumClientLeft{display:grid;grid-template-columns:30mm 1fr;min-height:39mm;border-right:.3mm solid #b7b7b7}.premiumClientLeft>div:first-child{background:#004a48}.premiumClientIcon{width:19mm;height:19mm;border-radius:50%;font-size:12mm;margin:9mm auto 0;color:#d49b08;background:#fff;display:flex;align-items:center;justify-content:center}.premiumClientLeft h2{font-size:4.7mm;margin:12mm 0 2mm;color:#005a55}.premiumClientLeft p{font-size:3.8mm;margin:0 0 7mm}.premiumClientLeft span{display:block;width:38mm;border-top:.35mm dotted #c6d1d1}.premiumClientDetails{padding:4mm 5mm;display:grid}.premiumClientDetails div{display:grid;grid-template-columns:38mm 1fr;align-items:center;min-height:8.3mm;font-size:3.45mm;border-bottom:.3mm dotted #c6d1d1}.premiumClientDetails b,.premiumClientDetails span{font-size:3.45mm;color:#111}.premiumInvoiceTable{width:100%;margin:0 0 7mm;border-collapse:separate;border-spacing:0;border:.25mm solid #d0d0d0;table-layout:fixed}.premiumInvoiceTable th{background:#004a48;color:#fff;font-size:3.2mm;padding:3.2mm 1.5mm;border:.25mm solid #3d716d;text-align:center}.premiumInvoiceTable td{height:20mm;color:#111;background:#fff;border:.25mm solid #d6d6d6;font-size:3.6mm;padding:3mm;text-align:center}.premiumInvoiceTable td:nth-child(2){text-align:left}.premiumInvoiceTable em{font-size:3.1mm}.premiumTotalsGrid{display:grid;grid-template-columns:1fr 1.08fr;gap:7mm}.amountWordsCard{display:grid;grid-template-columns:23mm 1fr;min-height:35mm;padding:5mm;border:.35mm solid #d0d0d0;border-radius:2mm}.docIcon{width:17mm;height:17mm;border-radius:50%;font-size:7mm;background:#004a48;color:#fff;display:flex;align-items:center;justify-content:center}.amountWordsCard p{font-size:3.35mm;margin:0 0 1.8mm}.amountWordsCard h2{font-size:5.1mm;line-height:1.18;color:#005a55;margin:0}.amountWordsCard h3{font-size:4.2mm;color:#005a55;margin:2mm 0 0}.totalCard{border:.35mm solid #d0d0d0;border-radius:2mm;overflow:hidden}.totalLineV2{display:flex;justify-content:space-between;padding:3.8mm 5mm;border-bottom:.25mm solid #d0d0d0;font-size:3.65mm}.totalFinalV2{display:flex;justify-content:space-between;background:#004a48;color:#fff;border-left:1.6mm solid #d49b08;padding:4.8mm 5mm;font-size:5.6mm;line-height:1;font-weight:1000}.totalFinalV2 span:last-child{font-size:6.8mm}.premiumBottomWave{position:absolute;left:0;right:0;bottom:0;height:15mm;border-top:1.4mm solid #d49b08;background:#004a48;border-top-left-radius:70% 15mm}@media print{.printToolbar{display:none}.invoiceA4{margin:0;width:210mm;height:297mm;box-shadow:none}}
`;}
function invoiceA4HeaderHTML(company){
  const now=new Date();
  const type=String(company?.businessType||'').toUpperCase();
  return `<div class="invoiceOnePageHeader">
    <div class="invoiceLogoBlock"><div class="invoiceLogoG3">G3</div><small>Date : ${now.toLocaleDateString('fr-FR')}<br>Heure : ${now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</small></div>
    <div class="invoiceHeadCol"><p><b>Raison sociale :</b> ${esc(company?.name||'')}</p><p><b>RCCM :</b> ${esc(company?.rccm||'')}</p><p><b>Activité :</b> ${esc(company?.activity||company?.businessType||'')}</p><p><b>Adresse :</b> ${esc(company?.address||'')}</p></div>
    <div class="invoiceHeadCol"><p><b>Forme juridique :</b> ${esc(company?.legalForm||'')}</p><p><b>Compte contribuable :</b> ${esc(company?.taxAccount||'')}</p><p><b>Téléphone :</b> ${esc(company?.phone||'')}</p><p><b>Année de gestion :</b> ${getManageYear()}</p></div>
    <div class="invoiceHeadCol"><p><b>Type :</b> ${esc(type)}</p><p><b>Gérant :</b> ${esc(company?.owner||'')}</p><p><b>E-mail :</b> ${esc(company?.email||'')}</p><p><b>Exercice actif :</b> ${monthsList[getActiveMonth()]} ${getManageYear()}</p></div>
  </div><div class="invoiceTopLine"></div>`;
}
function standaloneInvoiceHTML(company,s,ref,dt){
  const invoiceBody=premiumSaleInvoiceHTML(company,s,ref,dt).replace(/<div class="reportBox premiumInvoice premiumInvoiceModel">|<div class="reportBox premiumInvoice premiumInvoiceModel onePageInvoice">/,'<div class="premiumInvoiceModel">');
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Facture '+esc(ref)+'</title><style>'+invoicePrintStyles()+'</style></head><body><div class="printToolbar"><button onclick="window.print()">Imprimer / PDF</button><button onclick="window.close()">Fermer</button></div><div class="invoiceA4">'+invoiceA4HeaderHTML(company)+invoiceBody+'</div><script>setTimeout(function(){window.focus()},200);</script></body></html>';
}
function openSalePdfPage(sid){
  const {d,company}=current();
  const s=(d.sales||[]).find(x=>x.companyId===company.id&&x.id===sid);
  if(!s) return alert('Vente introuvable');
  const ref=s.id, dt=new Date(s.date).toLocaleString('fr-FR');
  const html=standaloneInvoiceHTML(company,s,ref,dt);
  const w=window.open('','_blank');
  if(!w){
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    location.href=url;
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
}




/* Correctif PDF ÉTAT DU STOCK : page A4 professionnelle dédiée — catégories flexibles */
function stockPrintStyles(){return `
@page{size:A4 portrait;margin:0}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#fff;font-family:Arial,Helvetica,sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.printToolbar{position:fixed;top:10px;right:10px;z-index:50;display:flex;gap:8px}
.printToolbar button{border:0;border-radius:12px;padding:11px 14px;font-weight:900;cursor:pointer;background:#00625d;color:#fff}
.printToolbar button:first-child{background:#e1a500;color:#062b29}
.stockA4{position:relative;width:210mm;min-height:297mm;margin:0 auto;background:#fff;overflow:visible;padding:7mm 8mm 12mm}
.stockHeader{display:grid;grid-template-columns:34mm 1fr 1fr 1fr;gap:5mm;align-items:start;margin:0 0 5mm}
.stockLogo{text-align:center}
.stockLogoBox{width:22mm;height:22mm;margin:0 auto 3mm;border:.75mm solid #08928b;border-radius:3mm;display:flex;align-items:center;justify-content:center;font-size:10.5mm;font-weight:1000;color:#08928b;line-height:1}
.stockLogo small{display:block;font-size:2.25mm;line-height:1.15}
.stockInfo{border-left:.25mm solid #d6d6d6;padding-left:3mm;min-height:23mm}
.stockInfo p{margin:0 0 1.4mm;font-size:2.85mm;line-height:1.12}
.stockInfo b{font-weight:1000;color:#000}
.stockTopLine{height:.55mm;background:#009688;margin:0 0 5.5mm}
.stockTitle{text-align:center;margin:0 0 3.2mm}
.stockTitle h1{font-size:5.5mm;line-height:1;color:#004a48;letter-spacing:.04em;margin:0;text-transform:uppercase}
.stockGoldLine{height:.45mm;background:#d49b08;margin:0 0 2.4mm}
.stockCatStrip{display:block;background:#008a82;color:#fff6a8;padding:3mm 3.5mm;margin:0 0 4mm;min-height:15mm;height:auto;border:0;white-space:normal;overflow:visible;word-break:normal;overflow-wrap:anywhere;line-height:1.45}
.stockCatLine{display:block;color:#fff200;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:3.35mm;font-weight:700;line-height:1.45;white-space:normal;overflow-wrap:anywhere;word-break:normal}
.stockSubTitle{text-align:center;margin:0 0 3mm;break-inside:avoid}
.stockSubTitle h2{font-size:4.7mm;color:#004a48;letter-spacing:.03em;margin:0;text-transform:uppercase}
.stockTable{width:100%;border-collapse:collapse;table-layout:fixed;font-size:2.65mm;page-break-inside:auto}
.stockTable thead{display:table-header-group}
.stockTable tr{page-break-inside:avoid;break-inside:avoid}
.stockTable th{background:#eaf2ef;color:#004a48;border:.25mm solid #aebcb9;text-align:center;text-transform:uppercase;font-weight:1000;padding:2mm 1mm;line-height:1.05;overflow-wrap:anywhere}
.stockTable td{border:.25mm solid #bfc7c5;color:#111;padding:2.1mm 1.2mm;line-height:1.12;font-weight:700;vertical-align:middle;word-break:normal;overflow-wrap:anywhere}
.stockTable td:nth-child(2){font-weight:900}
.stockTable td:nth-child(4),.stockTable td:nth-child(5),.stockTable td:nth-child(6),.stockTable td:nth-child(7),.stockTable td:nth-child(8){text-align:center}
.stockFooterWave{position:absolute;left:0;right:0;bottom:0;height:9mm;border-top:.8mm solid #d49b08;background:#004a48;border-top-left-radius:70% 9mm}
.emptyCell{color:#777;text-align:center;padding:8mm!important}.stockMeta{font-size:2.5mm;text-align:right;color:#555;margin-top:2mm}
@media print{.printToolbar{display:none!important}body{background:#fff!important}.stockA4{margin:0!important;width:210mm!important;min-height:297mm!important;box-shadow:none!important}.stockCatStrip{height:auto!important;min-height:15mm!important;overflow:visible!important}.stockFooterWave{position:fixed}}
`;}
function stockA4HTML(company,items){
  const now=new Date();
  const type=(company.businessType||'').toUpperCase();
  const cats=[...new Set((items||[]).map(i=>String(i.cat||'').trim()).filter(Boolean))];
  const catText=cats.length ? cats.join(' / ') + ' /' : 'Aucune catégorie enregistrée';
  const rows=(items||[]).map(i=>{const boutique=isBoutiqueItem(i);return `<tr><td>${esc(i.code||'')}</td><td>${esc(i.name||'')}</td><td>${esc(i.cat||'')}</td><td>${boutique?'Produit':'Service'}</td><td>${boutique?(i.stockType==='unlimited'?'Illimité':Number(i.stock||0)):'-'}</td><td>${boutique?money(i.buy):'-'}</td><td>${money(i.sell)}</td><td>${boutique?autoBoutiqueChargePercent(i):Number(i.charge||0)}%</td></tr>`}).join('') || '<tr><td colspan="8" class="emptyCell">Aucun produit ou service enregistré.</td></tr>';
  return `<div class="stockA4"><div class="stockHeader"><div class="stockLogo"><div class="stockLogoBox">G3</div><small>Date : ${now.toLocaleDateString('fr-FR')}<br>Heure : ${now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</small></div><div class="stockInfo"><p><b>Raison sociale :</b> ${esc(company.name||'')}</p><p><b>RCCM :</b> ${esc(company.rccm||'')}</p><p><b>Activité :</b> ${esc(company.activity||company.businessType||'')}</p><p><b>Adresse :</b> ${esc(company.address||'')}</p></div><div class="stockInfo"><p><b>Forme juridique :</b> ${esc(company.legalForm||'')}</p><p><b>Compte contribuable :</b> ${esc(company.taxAccount||'')}</p><p><b>Téléphone :</b> ${esc(company.phone||'')}</p><p><b>Année de gestion :</b> ${getManageYear()}</p></div><div class="stockInfo"><p><b>Type :</b> ${esc(type)}</p><p><b>Gérant :</b> ${esc(company.owner||'')}</p><p><b>E-mail :</b> ${esc(company.email||'')}</p><p><b>Exercice actif :</b> ${monthsList[getActiveMonth()]} ${getManageYear()}</p></div></div><div class="stockTopLine"></div><div class="stockTitle"><h1>LISTE DES CATÉGORIES</h1></div><div class="stockGoldLine"></div><div class="stockCatStrip"><span class="stockCatLine">${esc(catText)}</span></div><div class="stockSubTitle"><h2>ÉTAT DU STOCK — LISTE DES PRODUITS ET SERVICES</h2></div><div class="stockGoldLine"></div><table class="stockTable"><colgroup><col style="width:13%"><col style="width:16%"><col style="width:15%"><col style="width:12%"><col style="width:9%"><col style="width:12%"><col style="width:13%"><col style="width:10%"></colgroup><thead><tr><th>Code</th><th>Élément</th><th>Catégorie</th><th>Type</th><th>Qté</th><th>Achat U.</th><th>Vente / Prix</th><th>Charges %</th></tr></thead><tbody>${rows}</tbody></table><div class="stockMeta">Document généré par GLOBAL 3 — MEGA SERVICES DIABO</div><div class="stockFooterWave"></div></div>`;
}
function standaloneStockHTML(company,items){
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>État du stock</title><style>'+stockPrintStyles()+'</style></head><body><div class="printToolbar"><button onclick="window.print()">Imprimer / PDF</button><button onclick="window.close()">Fermer</button></div>'+stockA4HTML(company,items)+'<script>setTimeout(function(){window.focus();},200);</script></body></html>';
}
function openStockPdfPage(){
  const {d,company}=current();
  const items=(d.items||[]).filter(i=>i.companyId===company.id);
  const html=standaloneStockHTML(company,items);
  const w=window.open('','_blank');
  if(!w){const blob=new Blob([html],{type:'text/html;charset=utf-8'}); const url=URL.createObjectURL(blob); location.href=url; return;}
  w.document.open(); w.document.write(html); w.document.close();
}

function serviceReportPrintStyles(){return `
*{box-sizing:border-box}html,body{margin:0;padding:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#061f1f;-webkit-print-color-adjust:exact;print-color-adjust:exact}.printToolbar{position:fixed;top:10px;right:10px;z-index:999;display:flex;gap:8px}.printToolbar button{border:0;border-radius:10px;padding:10px 14px;font-weight:900;cursor:pointer;background:#00625d;color:#fff}.printToolbar button:first-child{background:#e1a500;color:#062b29}.reportA4{width:210mm;min-height:297mm;margin:0 auto;background:#fff;padding:7mm 7mm 10mm;position:relative;box-shadow:0 0 18px rgba(0,0,0,.18);overflow:hidden}.rHeader{display:grid;grid-template-columns:34mm 1fr 1fr 1.08fr;gap:5mm;align-items:start;margin-bottom:5mm}.rLogo{text-align:center}.rLogoBox{width:19mm;height:19mm;border:1.2mm solid #009287;border-radius:4mm;margin:0 auto 2mm;display:flex;align-items:center;justify-content:center;color:#009287;font-size:10mm;font-weight:1000;line-height:1}.rLogo small{display:block;font-size:2mm;line-height:1.18;color:#111}.rInfo{border-left:.35mm solid #d3d3d3;padding-left:3mm;min-height:24mm}.rInfo p{font-size:2.85mm;line-height:1.2;margin:0 0 2.5mm;color:#111;white-space:normal;overflow-wrap:anywhere}.rInfo b{font-weight:1000}.topLine{height:.55mm;background:#008b82;margin:0 0 10mm}.reportTitle{text-align:center;margin:0 0 4mm}.reportTitle h1{font-size:5.2mm;line-height:1.15;color:#004a48;letter-spacing:.04em;margin:0;text-transform:uppercase;font-weight:1000}.goldLine{height:.45mm;background:#d8a700;margin:0 0 9mm}.summary{margin:0 0 8mm;font-size:4.5mm;line-height:1.25;color:#082020}.summary b{font-weight:1000}.blockTitle{height:8.5mm;background:#004a48;color:#ffd84a;display:flex;align-items:center;justify-content:center;text-transform:uppercase;font-size:3.25mm;font-weight:1000;letter-spacing:.03em;margin:0 0 3.5mm}.reportTable{width:100%;border-collapse:collapse;table-layout:fixed;font-size:2.35mm;margin:0 0 8mm}.reportTable th{background:#eaf2ef;color:#004a48;border:.25mm solid #b9c6c4;text-align:center;text-transform:uppercase;font-weight:1000;padding:1.7mm 1mm;line-height:1.05}.reportTable td{border:.25mm solid #c8cdcc;color:#111;background:#fff;padding:2.1mm 1.2mm;line-height:1.15;vertical-align:middle;word-break:normal;overflow-wrap:anywhere}.reportTable td:nth-child(4),.reportTable td:nth-child(6),.reportTable td:nth-child(7),.reportTable td:nth-child(8){text-align:center}.reportTable td:nth-child(8){text-align:right}.saleBadge{display:inline-block;margin-top:1mm;background:#fff2b8;color:#111;border:.25mm solid #caa600;border-radius:5mm;padding:.4mm 1.2mm;font-size:1.8mm;font-weight:900}.totalStrip{width:100%;border:.35mm solid #d8a700;background:#fff2b8;min-height:8mm;display:flex;align-items:center;justify-content:flex-end;text-align:right;padding:2mm 3mm;font-size:3mm;font-weight:1000;color:#000;margin-top:2mm}.reportMeta{position:absolute;left:7mm;right:7mm;bottom:5mm;border-top:.3mm solid #e6e6e6;padding-top:2mm;font-size:2.25mm;color:#555;text-align:right}.emptyCell{text-align:center;color:#666;padding:8mm!important}.pageFiller{height:120mm}@media print{.printToolbar{display:none!important}@page{size:A4 portrait;margin:0}html,body{background:#fff!important;margin:0!important;padding:0!important}.reportA4{margin:0!important;width:210mm!important;min-height:297mm!important;box-shadow:none!important;page-break-after:avoid!important}.reportTable thead{display:table-header-group}.reportTable tr{page-break-inside:avoid;break-inside:avoid}.pageFiller{height:auto}}
`;}
function serviceReportA4HTML(company,sales,admin=false){
  const now=new Date();
  const month=monthsList[getActiveMonth()];
  const year=getManageYear();
  const type=String(company.businessType||'').toUpperCase();
  const sorted=(sales||[]).slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
  const total=sorted.reduce((a,b)=>a+Number(b.total||0),0);
  const profit=sorted.reduce((a,b)=>a+Number(b.profit||0),0);
  const rows=sorted.map(s=>{const user=(seed().users||[]).find(u=>u.id===s.userId);const clientTxt=s.client||'Non précisé';const contact=(clientTxt.match(/(\+?\d[\d\s]{5,})/)||[])[1]||'';const clientName=clientTxt.replace(/\s*\/\s*.*/,'')||'Non précisé';const badge=s.clientType==='contrat'?'Contrat':'Simple';const caisse=user?.role||'admin';return `<tr><td>${esc(s.id||'')}</td><td>${new Date(s.date).toLocaleString('fr-FR')}</td><td>${esc(clientName)}<br><span class="saleBadge">${badge}</span></td><td><span class="saleBadge">${esc(caisse)}</span></td><td>${esc(contact)}</td><td>${Number(s.qty||1)}</td><td>${money(s.serviceFee||0)}</td><td>${money(s.total||0)}</td></tr>`}).join('') || '<tr><td colspan="8" class="emptyCell">Aucune vente validée disponible.</td></tr>';
  return `<div class="reportA4"><div class="rHeader"><div class="rLogo"><div class="rLogoBox">G3</div><small>Date : ${now.toLocaleDateString('fr-FR')}<br>Heure : ${now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</small></div><div class="rInfo"><p><b>Raison sociale :</b> ${esc(company.name||'')}</p><p><b>RCCM :</b> ${esc(company.rccm||'')}</p><p><b>Activité :</b> ${esc(company.activity||company.businessType||'')}</p><p><b>Adresse :</b> ${esc(company.address||'')}</p></div><div class="rInfo"><p><b>Forme juridique :</b> ${esc(company.legalForm||'')}</p><p><b>Compte contribuable :</b> ${esc(company.taxAccount||'')}</p><p><b>Téléphone :</b> ${esc(company.phone||'')}</p><p><b>Année de gestion :</b> ${year}</p></div><div class="rInfo"><p><b>Type :</b> ${esc(type)}</p><p><b>Gérant :</b> ${esc(company.owner||'')}</p><p><b>E-mail :</b> ${esc(company.email||'')}</p><p><b>Exercice actif :</b> ${month} ${year}</p></div></div><div class="topLine"></div><div class="reportTitle"><h1>RAPPORT GÉNÉRAL DÉTAILLÉ DES SERVICES VENDUS</h1></div><div class="goldLine"></div><div class="summary"><div>Commandes validées <b>${sorted.length}</b></div><div>Total ventes <b>${money(total)}</b></div></div><div class="blockTitle">RAPPORT GÉNÉRAL DES VENTES</div><table class="reportTable"><colgroup><col style="width:15%"><col style="width:10.5%"><col style="width:17%"><col style="width:7%"><col style="width:10.5%"><col style="width:6.5%"><col style="width:10.5%"><col style="width:23%"></colgroup><thead><tr><th>N° Facture</th><th>Date</th><th>Client</th><th>Caisse</th><th>Contact</th><th>Qté</th><th>Frais service</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><div class="totalStrip">TOTAL EXERCICE ${month} ${year} : ${money(total)}${admin?' | Bénéfice : '+money(profit):''}</div><div class="pageFiller"></div><div class="reportMeta">Document généré par GLOBAL 3 — MEGA SERVICES DIABO</div></div>`;
}
function standaloneServiceReportHTML(company,sales,admin=false){return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rapport services vendus</title><style>'+serviceReportPrintStyles()+'</style></head><body><div class="printToolbar"><button onclick="window.print()">Imprimer / PDF</button><button onclick="window.close()">Fermer</button></div>'+serviceReportA4HTML(company,sales,admin)+'<script>setTimeout(function(){window.focus()},200);</script></body></html>';}
function openServiceReportPdfPage(){
  const {d,company,admin}=current();
  const sales=(d.sales||[]).filter(s=>s.companyId===company.id&&isInActiveExercise(s));
  const html=standaloneServiceReportHTML(company,sales,admin);
  const w=window.open('','_blank');
  if(!w){const blob=new Blob([html],{type:'text/html;charset=utf-8'}); const url=URL.createObjectURL(blob); location.href=url; return;}
  w.document.open(); w.document.write(html); w.document.close();
}

function yearManagementPrintStyles(){return `
*{box-sizing:border-box}html,body{margin:0;padding:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;color:#062b29;-webkit-print-color-adjust:exact;print-color-adjust:exact}.printToolbar{position:fixed;top:10px;right:10px;z-index:999;display:flex;gap:8px}.printToolbar button{border:0;border-radius:10px;padding:10px 14px;font-weight:900;cursor:pointer;background:#00625d;color:#fff}.printToolbar button:first-child{background:#e1a500;color:#062b29}.yearA4{width:210mm;height:297mm;margin:0 auto;background:#fff;padding:6mm 6.5mm 6mm;position:relative;box-shadow:0 0 18px rgba(0,0,0,.18);overflow:hidden}.yHeader{display:grid;grid-template-columns:32mm 1fr 1fr 1.08fr;gap:4.5mm;align-items:start;margin-bottom:4mm}.yLogo{text-align:center}.yLogoBox{width:19mm;height:19mm;border:1.1mm solid #009287;border-radius:4mm;margin:0 auto 1.5mm;display:flex;align-items:center;justify-content:center;color:#009287;font-size:10mm;font-weight:1000;line-height:1}.yLogo small{display:block;font-size:1.9mm;line-height:1.12;color:#111}.yInfo{border-left:.35mm solid #d3d3d3;padding-left:2.8mm;min-height:23mm}.yInfo p{font-size:2.65mm;line-height:1.14;margin:0 0 2.05mm;color:#111;white-space:normal;overflow-wrap:anywhere}.yInfo b{font-weight:1000}.yTopLine{height:.55mm;background:#008b82;margin:0 0 3mm}.yBanner{height:13.2mm;background:#004a48;color:#ffd84a;display:flex;align-items:center;text-transform:uppercase;font-size:3.55mm;font-weight:1000;letter-spacing:.02em;margin:0 0 7mm;padding:0 5.2mm;position:relative}.yBanner:before{content:'';width:1.35mm;height:8mm;border-radius:3mm;background:#ffd84a;margin-right:2.4mm}.yearPanel{border:.32mm solid #e5c248;border-radius:2.4mm;padding:2.7mm 2.8mm 2.9mm;background:#fffdf8}.yearPanelTitle{text-align:center;margin:0 0 2.7mm}.yearPanelTitle h1{font-size:3.85mm;line-height:1.05;color:#004a48;letter-spacing:.02em;margin:0;text-transform:uppercase;font-weight:1000}.yearPanelTitle h3{font-size:2.2mm;line-height:1.05;color:#7b6100;margin:.6mm 0 0;font-weight:900}.yMonthsGrid{display:grid;grid-template-columns:repeat(4,1fr);gap:2.1mm;margin:0 0 2.8mm}.yMonthCard{height:24.2mm;border:.25mm solid #ead799;border-radius:2mm;padding:2.35mm 2.7mm;background:#fffef9;color:#073432;display:flex;flex-direction:column;justify-content:space-between;break-inside:avoid}.yMonthCard.active{background:#fff6cf;border-color:#e0b000}.yMonthCard h4{margin:0 0 1.8mm;font-size:2.75mm;color:#004a48;font-weight:1000}.yMonthCard p{margin:0;font-size:2.2mm;line-height:1.15;color:#173f3c}.yMonthCard b{font-weight:1000;color:#001c1b}.yOpenPill{display:inline-flex;align-items:center;justify-content:center;margin-top:1.6mm;width:25mm;min-height:6mm;border-radius:6mm;background:#e8f8f8;color:#004a48;font-size:2.15mm;font-weight:1000}.yearlyA4Table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:1.95mm;border-radius:1.8mm;overflow:hidden}.yearlyA4Table th{background:#004a48;color:#ffd84a;border:.22mm solid #004a48;text-transform:uppercase;font-weight:1000;text-align:center;padding:1.65mm .55mm;line-height:1.02}.yearlyA4Table th:first-child{text-align:left}.yearlyA4Table td{border:.2mm solid #e5e9e8;background:#fff;color:#153c39;text-align:center;padding:1.35mm .55mm;line-height:1.02;white-space:nowrap}.yearlyA4Table td:first-child{text-align:left;white-space:normal}.yearlyA4Table tr.activeYearRow td{background:#fff6cf!important;font-weight:1000;color:#061f1f}.yearlyA4Table tr.total td{background:#fff0ad!important;font-weight:1000;color:#061f1f}.yearMeta{position:absolute;left:6.5mm;right:6.5mm;bottom:3.5mm;border-top:.25mm solid #e6e6e6;padding-top:1.4mm;font-size:2mm;color:#666;text-align:right}@media print{.printToolbar{display:none!important}@page{size:A4 portrait;margin:0}html,body{background:#fff!important;margin:0!important;padding:0!important;width:210mm!important;height:297mm!important;overflow:hidden!important}.yearA4{margin:0!important;width:210mm!important;height:297mm!important;min-height:0!important;box-shadow:none!important;page-break-after:avoid!important;page-break-before:avoid!important;break-after:avoid!important}.yearlyA4Table tr,.yMonthCard{page-break-inside:avoid;break-inside:avoid}}
`;}
function yearManagementA4HTML(company,sales,obligations){
  const now=new Date();
  const year=getManageYear(), activeMonth=getActiveMonth();
  const type=String(company.businessType||'').toUpperCase();
  const rows=monthsList.map((m,i)=>{const ms=(sales||[]).filter(s=>{const dt=new Date(s.date);return dt.getFullYear()===year&&dt.getMonth()===i});const monthObligations=getObligationsForMonth(current().d,current().company.id,year,i);const obligationTotal=getMonthlyObligationTotal(monthObligations, ms);const commandes=ms.length, articles=ms.reduce((a,b)=>a+Number(b.qty||0),0), ca=ms.reduce((a,b)=>a+Number(b.total||0),0), serviceFee=ms.reduce((a,b)=>a+Number(b.serviceFee||0),0), charges=ms.reduce((a,b)=>a+Number(b.charges||0),0), benef=ms.reduce((a,b)=>a+Number(b.profit||0),0), net=benef-obligationTotal;return {m,i,commandes,articles,ca,serviceFee,charges,benef,obligations:obligationTotal,net};});
  const total=rows.reduce((a,r)=>({commandes:a.commandes+r.commandes,articles:a.articles+r.articles,ca:a.ca+r.ca,serviceFee:a.serviceFee+r.serviceFee,charges:a.charges+r.charges,benef:a.benef+r.benef,obligations:a.obligations+r.obligations,net:a.net+r.net}),{commandes:0,articles:0,ca:0,serviceFee:0,charges:0,benef:0,obligations:0,net:0});
  const cards=rows.map(r=>`<div class="yMonthCard ${r.i===activeMonth?'active':''}"><div><h4>${esc(r.m)}</h4><p>Commandes : <b>${r.commandes}</b><br>CA : <b>${money(r.ca)}</b><br>Net : <b>${money(r.net)}</b></p></div><span class="yOpenPill">Ouvrir ce mois</span></div>`).join('');
  const tr=rows.map(r=>`<tr class="${r.i===activeMonth?'activeYearRow':''}"><td>${esc(r.m)}</td><td>${r.commandes}</td><td>${r.articles}</td><td>${money(r.ca)}</td><td>${money(r.serviceFee)}</td><td>${money(r.charges)}</td><td>${money(r.benef)}</td><td>${money(r.obligations)}</td><td>${money(r.net)}</td></tr>`).join('');
  return `<div class="yearA4"><div class="yHeader"><div class="yLogo"><div class="yLogoBox">G3</div><small>Date : ${now.toLocaleDateString('fr-FR')}<br>Heure : ${now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</small></div><div class="yInfo"><p><b>Raison sociale :</b> ${esc(company.name||'')}</p><p><b>RCCM :</b> ${esc(company.rccm||'')}</p><p><b>Activité :</b> ${esc(company.activity||company.businessType||'')}</p><p><b>Adresse :</b> ${esc(company.address||'')}</p></div><div class="yInfo"><p><b>Forme juridique :</b> ${esc(company.legalForm||'')}</p><p><b>Compte contribuable :</b> ${esc(company.taxAccount||'')}</p><p><b>Téléphone :</b> ${esc(company.phone||'')}</p><p><b>Année de gestion :</b> ${year}</p></div><div class="yInfo"><p><b>Type :</b> ${esc(type)}</p><p><b>Gérant :</b> ${esc(company.owner||'')}</p><p><b>E-mail :</b> ${esc(company.email||'')}</p><p><b>Exercice actif :</b> ${monthsList[activeMonth]} ${year}</p></div></div><div class="yTopLine"></div><div class="yBanner">ANNÉE DE GESTION ADMINISTRATEUR</div><div class="yearPanel"><div class="yearPanelTitle"><h1>TABLEAU DE GESTION SUR 12 MOIS</h1><h3>${esc(company.name||'Entreprise')} — Année ${year}</h3></div><div class="yMonthsGrid">${cards}</div><table class="yearlyA4Table"><colgroup><col style="width:12%"><col style="width:9%"><col style="width:8%"><col style="width:14%"><col style="width:12%"><col style="width:12%"><col style="width:12%"><col style="width:11%"><col style="width:10%"></colgroup><thead><tr><th>Mois</th><th>Commandes</th><th>Articles</th><th>Chiffre d’affaires</th><th>Frais service</th><th>Charges estimées</th><th>Bénéfice estimé</th><th>Obligations</th><th>Résultat net</th></tr></thead><tbody>${tr}<tr class="total"><td>TOTAL ANNUEL</td><td>${total.commandes}</td><td>${total.articles}</td><td>${money(total.ca)}</td><td>${money(total.serviceFee)}</td><td>${money(total.charges)}</td><td>${money(total.benef)}</td><td>${money(total.obligations)}</td><td>${money(total.net)}</td></tr></tbody></table></div><div class="yearMeta">Document généré par GLOBAL 3 — MEGA SERVICES DIABO</div></div>`;
}
function standaloneYearManagementHTML(company,sales,obligations){return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tableau de gestion sur 12 mois</title><style>'+yearManagementPrintStyles()+'</style></head><body><div class="printToolbar"><button onclick="window.print()">Imprimer / PDF</button><button onclick="window.close()">Fermer</button></div>'+yearManagementA4HTML(company,sales,obligations)+'<script>setTimeout(function(){window.focus()},200);</script></body></html>';}
function openYearManagementPdfPage(){
  const {d,company}=current();
  /* Impression PDF sans sécurité : le PDF Année de gestion doit s'ouvrir même si le contrôle admin bloque l'interface. */
  const sales=(d.sales||[]).filter(s=>s.companyId===company.id);
  const obligations=getObligations(d,company.id);
  const html=standaloneYearManagementHTML(company,sales,obligations);
  const w=window.open('','_blank');
  if(!w){const blob=new Blob([html],{type:'text/html;charset=utf-8'}); const url=URL.createObjectURL(blob); location.href=url; return;}
  w.document.open(); w.document.write(html); w.document.close();
}




/* Correctif panier : seules les ventes NON validées restent visibles dans le panier.
   Les ventes validées restent conservées dans les rapports, mais disparaissent du panier. */
function getCartCutoffDate(d,cid){
  const clearedAt=(d.cartClearedAt&&d.cartClearedAt[cid])||'';
  const validatedAt=(d.cartValidatedAt&&d.cartValidatedAt[cid])||'';
  if(clearedAt && validatedAt) return String(clearedAt)>String(validatedAt)?clearedAt:validatedAt;
  return clearedAt || validatedAt || '';
}
function getCurrentCompanyCartSales(){
  const {d,company}=current();
  const cid=company.id;
  const cutoff=getCartCutoffDate(d,cid);
  return (d.sales||[]).filter(s=>s.companyId===cid && (!cutoff || String(s.date||'')>cutoff));
}
function validateCart(){
  const {d,company}=current();
  const cart=getCurrentCompanyCartSales();
  if(!cart.length){ alert('Panier vide.'); return; }
  const now=new Date().toISOString();
  d.cartValidatedAt=d.cartValidatedAt||{};
  d.cartClearedAt=d.cartClearedAt||{};
  d.cartValidatedAt[company.id]=now;
  d.cartClearedAt[company.id]=now;
  save(d);
  logCaisseAction('Validation des ventes','Panier validé : '+cart.length+' ligne(s)');
  alert('Commande validée avec succès. Le panier est maintenant vide et la vente reste dans le rapport général.');
  renderDash('panier');
}
function emptyCart(){
  const {d,company}=current();
  const cart=getCurrentCompanyCartSales();
  if(!cart.length){ alert('Panier déjà vide.'); return; }
  if(!confirm('Vider le panier actuel ? Les ventes déjà enregistrées resteront dans le rapport général.')) return;
  d.cartClearedAt=d.cartClearedAt||{};
  d.cartClearedAt[company.id]=new Date().toISOString();
  save(d);
  logCaisseAction('Vider panier','Panier caisse vidé');
  renderDash('panier');
}
function filterSalesByInvoice(){
  const q=String(document.getElementById('invoiceSearch')?.value||'').toLowerCase().trim();
  document.querySelectorAll('tr[data-invoice]').forEach(tr=>{
    tr.style.display = (!q || String(tr.getAttribute('data-invoice')||'').includes(q)) ? '' : 'none';
  });
}
function openEditSalePopup(sid){
  const {d,company}=current();
  const s=(d.sales||[]).find(x=>x.companyId===company.id&&x.id===sid);
  if(!s) return alert('Vente introuvable');
  openEditCartLine(sid);
}

function printSaleReport(sid){logCaisseAction('Impression facture / reçu','Facture '+sid); const {d,company}=current(); const s=d.sales.find(x=>x.companyId===company.id&&x.id===sid); if(!s) return alert('Vente introuvable'); const ref=s.id, dt=new Date(s.date).toLocaleString('fr-FR'); shell(`<div class="g2panel printable"><div class="reportActions no-print"><button onclick="show('rapports')">Retour au rapport</button><button onclick="openSalePdfPage('${s.id}')">Imprimer / PDF</button><button onclick="shareText('${secureDocLink(ref)}')">Partager</button></div>${premiumSaleInvoiceHTML(company,s,ref,dt)}</div>`,'rapports')}
function serviceReport(items,sales,admin=false){
  const total=sales.reduce((a,b)=>a+Number(b.total||0),0);
  const count=sales.length;
  if(!sales.length) return `<div class="serviceBlock detailedSalesBlock"><h2>RAPPORT GÉNÉRAL DES VENTES</h2><p>Aucune vente validée disponible.</p>${admin?'<div class="clearHistoryBar no-print"><button class="clearHistoryBtn" onclick="clearSalesHistory()">🗑️ Vider l’historique</button><small>Aucune vente à supprimer pour le moment.</small></div>':''}</div>`;
  return `<div class="salesSummary"><div>Commandes validées <b>${count}</b></div><div>Total ventes <b>${money(total)}</b></div></div>
  <div class="serviceBlock detailedSalesBlock"><h2>RAPPORT GÉNÉRAL DES VENTES</h2>
  <div class="invoiceSearchBox"><input id="invoiceSearch" oninput="filterSalesByInvoice()" placeholder="Rechercher une vente par N° de facture..."><button onclick="filterSalesByInvoice()">Rechercher</button></div>
  <table class="g2table detailedSalesTable"><tr><th>N° Facture</th><th>Date</th><th>Client</th><th>Caisse</th><th>Contact</th><th>Qté</th><th>Frais service</th><th>Total</th>${admin?'<th>Actions</th>':''}</tr>
  ${sales.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).map(s=>{
    const user=(seed().users||[]).find(u=>u.id===s.userId);
    const clientTxt=s.client||'Non précisé';
    const contact=(clientTxt.match(/(\+?\d[\d\s]{5,})/)||[])[1]||'';
    const clientName=clientTxt.replace(/\s*\/\s*.*/,'')||'Non précisé';
    const badge=s.clientType==='contrat'?'Contrat':'Simple';
    const caisse=user?.role||'caisse';
    return `<tr data-invoice="${esc(String(s.id).toLowerCase())}"><td>${esc(s.id)}</td><td>${new Date(s.date).toLocaleString('fr-FR')}</td><td>${esc(clientName)}<br><span class="saleBadge">${badge}</span></td><td><span class="saleBadge">${esc(caisse)}</span></td><td>${esc(contact)}</td><td>${Number(s.qty||1)}</td><td>${money(s.serviceFee||0)}</td><td>${money(s.total||0)}</td>${admin?`<td class="actionCell"><div class="rowActions"><button onclick="printSaleReport('${s.id}')">Imprimer</button><button class="btn2" onclick="openEditSalePopup('${s.id}')">Modifier</button><button class="danger" onclick="deleteSaleFromReport('${s.id}')">Supprimer</button></div></td>`:''}</tr>`
  }).join('')}
  </table>
  ${admin?'<div class="clearHistoryBar no-print"><button class="clearHistoryBtn" onclick="clearSalesHistory()">🗑️ Vider l’historique</button><small>Cette action supprimera définitivement toutes les ventes enregistrées.</small></div>':''}
  </div>`
}
function clientContractForm(){const {company}=current(); if(!hasPlanFeature(company,'contracts')) return '<p class="notice">Clients sous contrat non autorisés avec le plan FREE.</p>'; return `<div class="formCard contractForm"><input id="ccEdit" type="hidden"><div class="grid three"><input id="ccName" placeholder="Nom du client contrat"><input id="ccPhone" placeholder="Téléphone"><select id="ccMode"><option value="MENSUELLE">MENSUELLE</option><option value="FIN DE MOIS">FIN DE MOIS</option><option value="AVANCE">AVANCE</option></select><input id="ccRemise" type="number" value="0" placeholder="Remise %"><input id="ccObs" placeholder="Observation"><button id="ccSaveBtn" onclick="addContractClient()">+ Nouveau client contrat</button></div></div>`}
function clientContractList(clients,admin){return `<div class="clientList">${clients.map(c=>`<div class="clientLine"><div class="clientInfo"><div><b>${esc(c.name)}</b> — ${esc(c.phone||'')}</div><small>${esc(c.mode||'MENSUELLE')} • Remise : ${Number(c.remise||0)}% ${c.obs?'• '+esc(c.obs):''}</small></div>${admin?`<div class="clientActions"><button class="btn2" onclick="editContractClient('${c.id}')">Modifier</button><button onclick="generateMonthlyClientInvoice('${c.id}')">Facture mensuelle</button><button class="danger" onclick="deleteContractClient('${c.id}')">Supprimer</button></div>`:''}</div>`).join('')||'<p class="notice">Aucun client contrat enregistré.</p>'}</div>`}
function globalSalesReport(items,sales){
  const map={};
  sales.forEach(s=>{
    const it=items.find(i=>i.id===s.itemId||i.name===s.name);
    const key=(s.name||'Produit / service non précisé')+'__'+(it?.cat||'SERVICE / PRODUIT');
    if(!map[key]) map[key]={name:s.name||'Produit / service non précisé',cat:it?.cat||'SERVICE / PRODUIT',clients:new Set(),qty:0,total:0,serviceFee:0,charges:0,profit:0,count:0};
    const r=map[key];
    if(s.client) r.clients.add(s.client);
    r.qty+=Number(s.qty||0);
    r.total+=Number(s.total||0);
    r.serviceFee+=Number(s.serviceFee||0);
    r.charges+=Number(s.charges||0);
    r.profit+=Number(s.profit||0);
    r.count+=1;
  });
  const rows=Object.values(map);
  if(!rows.length) return '<div class="serviceBlock"><h2>Ventes généralisées des produits et services vendus</h2><p>Aucune vente enregistrée.</p></div>';
  const tq=rows.reduce((a,b)=>a+b.qty,0), tt=rows.reduce((a,b)=>a+b.total,0), tf=rows.reduce((a,b)=>a+b.serviceFee,0), tc=rows.reduce((a,b)=>a+b.charges,0), tp=rows.reduce((a,b)=>a+b.profit,0);
  return `<div class="serviceBlock"><h2>Ventes généralisées des produits et services vendus</h2><table><tr><th>Catégorie</th><th>Produit / Service</th><th>Nombre de ventes</th><th>Clients servis</th><th>Quantité totale</th><th>Chiffre d’affaires</th><th>Frais service</th><th>Charges estimées</th><th>Bénéfice estimé</th></tr>${rows.map(r=>`<tr><td>${esc(r.cat)}</td><td>${esc(r.name)}</td><td>${r.count}</td><td>${r.clients.size}</td><td>${r.qty}</td><td>${money(r.total)}</td><td>${money(r.serviceFee||0)}</td><td>${money(r.charges)}</td><td>${money(r.profit)}</td></tr>`).join('')}<tr class="total"><td colspan="4">TOTAL GLOBAL</td><td>${tq}</td><td>${money(tt)}</td><td>${money(tf)}</td><td>${money(tc)}</td><td>${money(tp)}</td></tr></table></div>`;
}

function clientTable(sales){const contratSales=sales.filter(s=>s.clientType==='contrat'&&s.client); const map={}; contratSales.forEach(s=>{(map[s.client]=map[s.client]||[]).push(s)}); return `<div class="contractConsumptionWrap"><table class="g2table contractConsumptionTable"><thead><tr><th>Date</th><th>Client</th><th>Service consommé</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th><th>Observation</th></tr></thead><tbody>${Object.entries(map).flatMap(([c,rows])=>rows.map(s=>`<tr><td>${new Date(s.date).toLocaleString('fr-FR')}</td><td>${esc(c)}</td><td>${esc(s.name)}</td><td>${Number(s.qty||1)}</td><td>${money(s.unit||0)}</td><td>${money(s.total)}</td><td>${esc(s.id)}</td></tr>`)).join('')||'<tr><td colspan="7">Aucun client sous contrat.</td></tr>'}</tbody></table></div><div class="totalLine contractConsumptionTotal">Total consommation : ${money(contratSales.reduce((a,b)=>a+Number(b.total||0),0))}</div>`}
function autoBoutiqueChargePercent(i){const sell=Number(i.sell||0), buy=Number(i.buy||0); if(!sell||!buy) return 0; return Math.round((buy/sell*100)*100)/100}
function isBoutiqueItem(i){return String(i?.type||'boutique').toLowerCase()!=='service'}
function chargesBase(items){return `<div class="reportBox slim"><h1>BASE DE CALCUL DES CHARGES</h1><h3>Produits et services — GLOBAL 3</h3><table><tr><th>Catégorie / Service principal</th><th>Produit / Service / Prestation</th><th>Estimation des charges (%)</th><th>Base de calcul</th></tr>${items.map(i=>{const boutique=isBoutiqueItem(i); const pct=boutique?autoBoutiqueChargePercent(i):(i.charge||30); return `<tr><td>${esc(i.cat||'SERVICE')}</td><td>${esc(i.name)}</td><td>${boutique?`<input type="number" value="${pct}" readonly disabled title="Calcul automatique : prix d’achat / prix de vente"><div class="miniNote">Automatique — prix d’achat / prix de vente</div>`:`<input class="chargeInput" data-id="${i.id}" type="number" min="0" max="100" value="${pct}">`}</td><td>${boutique?`Basé automatiquement sur le prix d’achat dans le prix de vente<br><b>${money(i.buy||0)} / ${money(i.sell||0)}</b>`:'Pourcentage appliqué sur le montant vendu'}</td></tr>`}).join('')||'<tr><td colspan="4">Ajoutez d’abord vos produits ou services dans Stocks.</td></tr>'}</table></div>`}
function saveChargePercentages(){if(!requireAdmin()) return;const {d,company}=current(); document.querySelectorAll('.chargeInput[data-id]').forEach(inp=>{const it=d.items.find(i=>i.id===inp.dataset.id&&i.companyId===company.id); if(it&&!isBoutiqueItem(it)) it.charge=+inp.value||0}); save(d); alert('Pourcentages enregistrés. Les produits BOUTIQUE restent calculés automatiquement avec le prix d’achat.'); renderDash('param')}
function getDefaultObligations(){return [['Salaire Agent de réception et d’enregistrement','Des bénéfices généraux',30000],['Salaire Agent d’opération','Des bénéfices généraux',30000],['Salaire Agent de propreté','Des bénéfices généraux',20000],['Salaire Directeur','Des bénéfices généraux',100000],['Électricité','Des bénéfices généraux',10000],['Internet','Des bénéfices généraux',15000]].map(r=>({id:id('obl'),designation:r[0],provenance:r[1],amount:r[2],baseType:'general',percent:0,targetId:null,targetName:''}))}
function getObligationsForMonth(d,cid,year,month){
  d.monthlyObligations=d.monthlyObligations||{};
  d.monthlyObligations[cid]=d.monthlyObligations[cid]||{};
  const y=String(year||getManageYear());
  const m=String(Number(month||0));
  d.monthlyObligations[cid][y]=d.monthlyObligations[cid][y]||{};
  d.monthlyObligations[cid][y][m]=d.monthlyObligations[cid][y][m]||[];
  return d.monthlyObligations[cid][y][m];
}
function getObligations(d,cid){
  return getObligationsForMonth(d,cid,getManageYear(),getActiveMonth());
}
function obligationForm(){
  const {d,company}=current();
  const categories=getCompanyCategories(d,company.id);
  const items=d.items.filter(i=>i.companyId===company.id).sort((a,b)=>String(a.name||'').localeCompare(String(b.name||''),'fr'));
  const catOpts=categories.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
  const itemOpts=items.map(i=>`<option value="${i.id}">${esc(i.name)} — ${esc(i.cat||i.type||'Produit / service')}</option>`).join('');
  return `<div class="formCard obligationForm"><input id="oEdit" type="hidden">
    <div class="grid three obligationGrid">
      <input id="oDesignation" placeholder="Désignation de l’obligation">
      <select id="oBaseType" onchange="toggleObligationMode()">
        <option value="general">Basée sur les bénéfices généraux</option>
        <option value="category">Basée sur une catégorie</option>
        <option value="item">Basée sur un produit ou service</option>
      </select>
      <select id="oCategoryTarget" class="obligationTarget" style="display:none"><option value="">Choisir une catégorie</option>${catOpts}</select>
      <select id="oItemTarget" class="obligationTarget" style="display:none"><option value="">Choisir un produit / service</option>${itemOpts}</select>
      <input id="oAmount" type="number" placeholder="Montant fixe à payer">
      <div class="field" id="oPercentBox" style="display:none"><input id="oPercent" type="number" placeholder="% du bénéfice concerné" min="0" max="100"></div>
      <button onclick="addObligation()" id="oSaveBtn">Ajouter obligation</button>
      <button class="btn2" onclick="clearObligationForm()">Vider le formulaire</button>
    </div>
    <p class="small darkSmall">Choisissez la base de l’obligation : bénéfices généraux, une catégorie complète, ou un produit/service précis. Pour catégorie et produit/service, le montant est calculé sur le bénéfice de l’exercice actif.</p>
  </div>`
}
function getActiveExerciseSales(){const {d,company}=current(); return (d.sales||[]).filter(s=>s.companyId===company.id&&isInActiveExercise(s));}
function getObligationBaseInfoForSales(r, salesRows){
  const {d,company}=current();
  const sales=Array.isArray(salesRows)?salesRows:getActiveExerciseSales();
  const baseType=r.baseType || (r.itemId?'item':'general');
  if(baseType==='category'){
    const cat=r.targetName||r.category||r.provenance||'';
    const ids=(d.items||[]).filter(i=>i.companyId===company.id&&String(i.cat||'')===String(cat)).map(i=>i.id);
    const rows=sales.filter(s=>ids.includes(s.itemId)||String(s.cat||'')===String(cat));
    return {label:'Catégorie : '+cat, profit:rows.reduce((a,b)=>a+Number(b.profit||0),0), total:rows.reduce((a,b)=>a+Number(b.total||0),0)};
  }
  if(baseType==='item'){
    const iid=r.targetId||r.itemId;
    const item=(d.items||[]).find(i=>i.id===iid&&i.companyId===company.id);
    const name=item?.name||r.targetName||r.provenance||'';
    const rows=sales.filter(s=>s.itemId===iid || String(s.name||'')===String(name));
    return {label:'Produit / service : '+name, profit:rows.reduce((a,b)=>a+Number(b.profit||0),0), total:rows.reduce((a,b)=>a+Number(b.total||0),0)};
  }
  const profit=sales.reduce((a,b)=>a+Number(b.profit||0),0);
  return {label:'Des bénéfices généraux', profit, total:sales.reduce((a,b)=>a+Number(b.total||0),0)};
}
function getObligationBaseInfo(r){
  return getObligationBaseInfoForSales(r, getActiveExerciseSales());
}
function getObligationValueForSales(r, salesRows){
  const baseType=r.baseType || (r.itemId?'item':'general');
  if(baseType==='general' && !Number(r.percent||0)) return Number(r.amount||0);
  const info=getObligationBaseInfoForSales(r, salesRows);
  return Math.round(Number(info.profit||0)*(Number(r.percent||0)/100));
}
function getObligationValue(r){
  return getObligationValueForSales(r, getActiveExerciseSales());
}
function getMonthlyObligationTotal(obligations, salesRows){
  return (obligations||[]).reduce((a,r)=>a+getObligationValueForSales(r, salesRows||[]),0);
}
function toggleObligationMode(){
  const t=$('#oBaseType')?.value||'general';
  const cat=$('#oCategoryTarget'), item=$('#oItemTarget'), amount=$('#oAmount'), pct=$('#oPercentBox');
  if(cat) cat.style.display=t==='category'?'block':'none';
  if(item) item.style.display=t==='item'?'block':'none';
  if(amount){amount.style.display=t==='general'?'block':'none'; amount.placeholder=t==='general'?'Montant fixe à payer':'Montant calculé automatiquement';}
  if(pct) pct.style.display=t==='general'?'none':'flex';
}
function clearObligationForm(){
  ['oEdit','oDesignation','oAmount','oPercent'].forEach(k=>{const el=$('#'+k); if(el) el.value=''});
  const t=$('#oBaseType'); if(t)t.value='general';
  const c=$('#oCategoryTarget'); if(c)c.value='';
  const i=$('#oItemTarget'); if(i)i.value='';
  const b=$('#oSaveBtn'); if(b)b.textContent='Ajouter obligation';
  toggleObligationMode();
}
function obligationsBox(profit, rows=null, admin=false){
  const {d,company}=current();
  rows=rows||getObligations(d,company.id);
  const total=rows.reduce((a,b)=>a+getObligationValue(b),0);
  const safeTotal=Math.max(total,1);
  const currentMonth=monthsList[getActiveMonth()]+' '+getManageYear();
  const rowHtml=rows.map(r=>{
    const val=getObligationValue(r);
    const pct=val/safeTotal*100;
    const fourchette=profit*(pct/100);
    return `<tr>
      <td>${esc(r.designation)}</td>
      <td>${esc(r.provenance||'Des bénéfices généraux')}</td>
      <td><span class="calcBadge">${pct.toFixed(2)}%</span></td>
      <td><span class="calcBadge">${money(fourchette)}</span></td>
      <td><span class="calcBadge">${money(val)}</span></td>
      <td><span class="calcBadge">${pct.toFixed(2)}%</span></td>
      ${admin?`<td class="actionCell"><div class="rowActions"><button onclick="editObligation('${r.id}')">Modifier</button><button class="danger" onclick="deleteObligation('${r.id}')">Supprimer</button></div></td>`:''}
    </tr>`;
  }).join('');
  return `<div class="reportBox slim obligationsReport">
    <h1>OBLIGATIONS MENSUELLES</h1>
    <h3>Charges fixes mensuelles — GLOBAL 3</h3>
    <div class="notice"><b>Mois concerné :</b> ${currentMonth}</div>
    <table class="obligationsTable">
      <thead>
        <tr>
          <th rowspan="2">Désignation</th>
          <th rowspan="2">Provenance</th>
          <th colspan="2">Fourchette</th>
          <th colspan="2">Salaire</th>
          ${admin?'<th rowspan="2">Action</th>':''}
        </tr>
        <tr>
          <th>% basé sur le total des obligations</th>
          <th>Valeur = (total bénéfices généraux × % basé sur le total des obligations)</th>
          <th>À payer</th>
          <th>% basé sur le total des obligations</th>
        </tr>
      </thead>
      <tbody>
        ${rowHtml}
        <tr class="total">
          <td colspan="2">TOTAL OBLIGATIONS À PAYER</td>
          <td><span class="calcBadge">100%</span></td>
          <td><span class="calcBadge">${money(profit)}</span></td>
          <td><span class="calcBadge">${money(total)}</span></td>
          <td><span class="calcBadge">100%</span></td>
          ${admin?'<td></td>':''}
        </tr>
      </tbody>
    </table>
  </div>`
}
function monthsGrid(sales,obligations=[]){
  const year=getManageYear(), activeMonth=getActiveMonth();
  const rows=monthsList.map((m,i)=>{
    const ms=sales.filter(s=>{const dt=new Date(s.date); return dt.getFullYear()===year && dt.getMonth()===i});
    const monthObligations=getObligationsForMonth(current().d,current().company.id,year,i);
    const obligationTotal=getMonthlyObligationTotal(monthObligations, ms);
    const commandes=ms.length, articles=ms.reduce((a,b)=>a+Number(b.qty||0),0), ca=ms.reduce((a,b)=>a+Number(b.total||0),0), serviceFee=ms.reduce((a,b)=>a+Number(b.serviceFee||0),0), charges=ms.reduce((a,b)=>a+Number(b.charges||0),0), benef=ms.reduce((a,b)=>a+Number(b.profit||0),0), net=benef-obligationTotal;
    return {m,i,commandes,articles,ca,serviceFee,charges,benef,obligations:obligationTotal,net};
  });
  const total=rows.reduce((a,r)=>({commandes:a.commandes+r.commandes,articles:a.articles+r.articles,ca:a.ca+r.ca,serviceFee:a.serviceFee+r.serviceFee,charges:a.charges+r.charges,benef:a.benef+r.benef,obligations:a.obligations+r.obligations,net:a.net+r.net}),{commandes:0,articles:0,ca:0,serviceFee:0,charges:0,benef:0,obligations:0,net:0});
  return `<div class="monthsGrid">${rows.map(r=>`<div class="monthCard ${r.i===activeMonth?'active':''}"><h4>${r.m}</h4><p>Commandes : <b>${r.commandes}</b><br>CA : <b>${money(r.ca)}</b><br>Net : <b>${money(r.net)}</b></p><button onclick="openManagementMonth(${r.i})">Ouvrir ce mois</button></div>`).join('')}</div>
  <table class="g2table yearlyTable"><tr><th>Mois</th><th>Commandes</th><th>Articles</th><th>Chiffre d’affaires</th><th>Frais service</th><th>Charges estimées</th><th>Bénéfice estimé</th><th>Obligations</th><th>Résultat net</th></tr>${rows.map(r=>`<tr class="${r.i===activeMonth?'activeYearRow':''}"><td>${r.m}</td><td>${r.commandes}</td><td>${r.articles}</td><td>${money(r.ca)}</td><td>${money(r.serviceFee)}</td><td>${money(r.charges)}</td><td>${money(r.benef)}</td><td>${money(r.obligations)}</td><td>${money(r.net)}</td></tr>`).join('')}<tr class="total"><td>TOTAL ANNUEL</td><td>${total.commandes}</td><td>${total.articles}</td><td>${money(total.ca)}</td><td>${money(total.serviceFee)}</td><td>${money(total.charges)}</td><td>${money(total.benef)}</td><td>${money(total.obligations)}</td><td>${money(total.net)}</td></tr></table>`
}
function usersTable(users,admin){return `<table class="g2table"><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Horaire caisse</th><th>Statut</th><th>Action</th></tr>${users.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.role)}</td><td>${u.role==='caisse'?esc(caisseAllowedRangeLabel(u)):'—'}</td><td>${esc(u.status)}${u.mustChangePassword?' <span class="saleBadge">mot de passe temporaire</span>':''}</td><td class="actionCell">${admin?`<div class="rowActions">${u.role!=='admin'?`<button class="danger" onclick="blockUser('${u.id}')">Bloquer</button>`:''}${u.role==='caisse'?`<button class="btn2" onclick="resetUserPasswordDirect('${u.id}')">Réinitialiser</button>`:'<span class="notice">Admin : Super Admin</span>'}</div>`:''}</td></tr>`).join('')}</table>`}
function showBilan(){if(!requireAdmin('La caisse ne peut pas voir le bilan détaillé, les bénéfices ou les charges globales.')) return;const {d,company}=current(), sales=d.sales.filter(s=>s.companyId===company.id&&isInActiveExercise(s)), items=d.items.filter(i=>i.companyId===company.id); const ca=sales.reduce((a,b)=>a+Number(b.total||0),0), charges=sales.reduce((a,b)=>a+Number(b.charges||0),0), profit=sales.reduce((a,b)=>a+Number(b.profit||0),0); const oblTotal=getObligations(d,company.id).reduce((a,r)=>a+getObligationValue(r),0); shell(`<div class="g2panel printable"><button onclick="show('rapports')">Retour administrateur</button> <button onclick="window.print()">Imprimer / PDF</button><div class="reportBox"><h1>RAPPORT BILAN DÉTAILLÉ DE L’ENTREPRISE</h1><h3>${esc(company.name)} — Exercice actif : ${monthsList[getActiveMonth()]} ${getManageYear()}<br>N° Rapport : BILAN-${Date.now()} | Date : ${new Date().toLocaleString('fr-FR')}</h3>${globalSalesReport(items,sales)}<div class="serviceBlock"><h2>Résumé financier de l’exercice actif</h2><table><tr><th>Indicateur</th><th>Valeur</th></tr><tr><td>Nombre total de clients servis</td><td>${new Set(sales.map(s=>s.client).filter(Boolean)).size}</td></tr><tr><td>Quantité totale vendue</td><td>${sales.reduce((a,b)=>a+Number(b.qty||0),0)}</td></tr><tr><td>Chiffre d’affaires total</td><td>${money(ca)}</td></tr><tr><td>Total des charges estimées</td><td>${money(charges)}</td></tr><tr><td>Bénéfice net estimé avant obligations</td><td>${money(profit)}</td></tr><tr><td>Total obligations mensuelles calculées</td><td>${money(oblTotal)}</td></tr><tr><td>Résultat net réel estimé après obligations</td><td>${money(profit-oblTotal)}</td></tr></table></div></div></div>`, 'rapports')}
function fichePaiementBox(){
  const {d,company}=current();
  const sales=d.sales.filter(s=>s.companyId===company.id&&isInActiveExercise(s));
  const ca=sales.reduce((a,b)=>a+b.total,0);
  const profit=sales.reduce((a,b)=>a+b.profit,0);
  const rows=getObligations(d,company.id);
  const total=rows.reduce((a,r)=>a+getObligationValue(r),0);
  const now=new Date();
  const mois=monthsList[getActiveMonth()]+' '+getManageYear();
  const ref='FPO-'+now.toISOString().replace(/[-:.TZ]/g,'').slice(0,12);
  const byGroup={};
  rows.forEach(r=>{const g=r.group||guessObligationGroup(r.designation); (byGroup[g]=byGroup[g]||[]).push(r)});
  const groups=Object.keys(byGroup);
  const body=groups.map(g=>`<tr class="ficheGroup"><td colspan="4">${esc(g)}</td></tr>`+byGroup[g].map(r=>`<tr>
    <td>${esc(r.designation)}</td>
    <td>${esc(r.provenance||'Des bénéfices généraux')}</td>
    <td class="salaryCell">${r.percent?esc(String(r.percent).replace('.',','))+'%':money(getObligationValue(r)).replace(' FCFA','')}</td>
    <td class="signatureCell"></td>
  </tr>`).join('')).join('');
  return `<div class="reportBox fichePaiementReport">
    <h1>FICHE DE PAIEMENT DES OBLIGATIONS MENSUELLES</h1>
    <h3>${esc(company.name)} — GLOBAL 3</h3>
    <div class="ficheSeparator"></div>
    <div class="ficheInfoGrid">
      <div><b>Référence :</b> ${ref}</div>
      <div><b>Mois concerné :</b> ${mois}</div>
      <div><b>Date d’édition :</b> ${now.toLocaleString('fr-FR')}</div>
      <div><b>Chiffre d’affaires :</b> ${money(ca)}</div>
      <div><b>Bénéfice avant obligations :</b> ${money(profit)}</div>
      <div><b>Total à prévoir :</b> ${money(total)}</div>
    </div>
    <table class="fichePaiementTable">
      <thead>
        <tr><th>Désignation</th><th>Provenance</th><th colspan="2">Salaire</th><th>Observation / Signature</th></tr>
        <tr><th></th><th></th><th>fixe</th><th>payer</th><th></th></tr>
      </thead>
      <tbody>
        ${body || '<tr><td colspan="5" class="emptyCart">Aucune obligation enregistrée.</td></tr>'}
        <tr class="total"><td colspan="2">TOTAL À PRÉVOIR</td><td>${money(total)}</td><td></td><td></td></tr>
      </tbody>
    </table>
  </div>`
}
function guessObligationGroup(txt=''){
  const t=String(txt).toLowerCase();
  if(t.includes('salaire')||t.includes('agent')||t.includes('directeur')||t.includes('personnel')) return 'Rémunération du personnel';
  if(t.includes('impôt')||t.includes('cnps')||t.includes('fiscal')||t.includes('social')) return 'Charges fiscales et sociales';
  return 'Frais généraux et charges d’exploitation';
}
function showFichePaiement(){if(!requireAdmin('La caisse ne peut pas voir les charges globales.')) return;shell(`<div class="g2panel printable"><div class="reportActions no-print"><button onclick="show('param')">Retour paramètres</button><button onclick="showFichePaiement()">Actualiser la fiche</button><button onclick="window.print()">Imprimer / PDF</button></div>${fichePaiementBox()}</div>`,'param')}
function openCustomCategoryBox(){document.querySelector('#customCategoryBox')?.classList.toggle('hidden')}
function addCustomCategory(){
  if(!requireAdmin()) return;
  const cat=$('#customCatName')?.value.trim();
  const kind=$('#customCatKind')?.value||'boutique';
  if(!cat) return alert('Nom de catégorie obligatoire.');
  const {d,company}=current();
  const rows=getCompanyCategoryRecords(d,company.id);
  if(planCode(company)==='FREE' && rows.length>=1) return alert('Plan FREE : vous pouvez ajouter une seule catégorie seulement (produits OU services).');
  if(rows.some(c=>String(c.name).toLowerCase()===cat.toLowerCase())) return alert('Cette catégorie existe déjà.');
  rows.push({name:cat,kind});
  saveCompanyCategoryRecords(d,company.id,rows);
  save(d); renderDash('stocks');
}
function editCategory(cat){
  if(!requireAdmin()) return;
  const {d,company}=current();
  const rows=getCompanyCategoryRecords(d,company.id);
  const rec=rows.find(c=>c.name===cat); if(!rec) return alert('Catégorie introuvable.');
  const newName=(prompt('Nouveau nom de la catégorie :', rec.name)||'').trim();
  if(!newName) return;
  const newKind=(prompt('Type de catégorie : tapez produit ou service', rec.kind==='service'?'service':'produit')||'').trim().toLowerCase().startsWith('s')?'service':'boutique';
  if(rows.some(c=>c.name!==cat && c.name.toLowerCase()===newName.toLowerCase())) return alert('Une catégorie porte déjà ce nom.');
  rec.name=newName; rec.kind=newKind;
  (d.items||[]).forEach(i=>{ if(i.companyId===company.id&&i.cat===cat){i.cat=newName; i.type=newKind; if(newKind==='service'){i.stock=0;i.alert=0;i.buy=0;} else {i.serviceFee=0;} } });
  saveCompanyCategoryRecords(d,company.id,rows); save(d); renderDash('stocks');
}
function deleteCategory(cat){
  if(!requireAdmin()) return;
  const {d,company}=current();
  const count=(d.items||[]).filter(i=>i.companyId===company.id&&i.cat===cat).length;
  if(!confirm('Supprimer la catégorie "'+cat+'" et ses '+count+' élément(s) ?')) return;
  d.items=(d.items||[]).filter(i=>!(i.companyId===company.id&&i.cat===cat));
  const rows=getCompanyCategoryRecords(d,company.id).filter(c=>c.name!==cat);
  saveCompanyCategoryRecords(d,company.id,rows); save(d); renderDash('stocks');
}

function updateAutoProductCharge(){
  const cat=$('#pCat')?.value||'';
  const selectedKind=$('#pCat')?.selectedOptions?.[0]?.dataset?.kind||categoryKind(cat);
  const isService=selectedKind==='service'||$('#pType')?.value==='service';
  const inp=$('#pCharge'), help=$('#chargeHelp');
  if(!inp) return;
  if(isService){ inp.readOnly=false; inp.disabled=false; if(help)help.textContent='Service : % appliqué sur le montant vendu.'; return; }
  const buy=Number($('#pBuy')?.value||0), sell=Number($('#pSell')?.value||0);
  const pct=sell>0?Math.round((buy/sell*100)*100)/100:0;
  inp.value=pct; inp.readOnly=true; inp.disabled=true;
  if(help) help.textContent='Produit : % automatique = prix d’achat unitaire ÷ prix de vente unitaire × 100.';
}
function addItem(){if(!requireAdmin('La caisse ne peut pas gérer les stocks.')) return;if(!ensureActiveExerciseEditable()) return;const {d,company}=current(), cid=company.id; const eid=$('#pEdit')?.value; const cat=$('#pCat')?.value||''; if(!cat) return alert('Sélectionnez ou créez une catégorie.'); const selectedKind=$('#pCat')?.selectedOptions?.[0]?.dataset?.kind||categoryKind(cat); const isService=selectedKind==='service'||($('#pType')?.value==='service'); const servicePrice=+($('#pServicePrice')?.value||0); const buy=isService?0:(+$('#pBuy')?.value||0), sell=isService?servicePrice:(+($('#pSell')?.value||0)); const charge=isService?(+($('#pCharge')?.value||0)):autoBoutiqueChargePercent({buy,sell}); const obj={companyId:cid,code:eid?($('#pCode')?.value||uniqueItemCode(d,cid,eid)):uniqueItemCode(d,cid),name:$('#pName').value,cat:cat,detail:($('#pDetail')?.value||''),buy,sell,stockType:isService?'none':($('#pStockType')?.value||'limited'),stock:isService?0:(($('#pStockType')?.value||'limited')==='unlimited'?0:(+$('#pStock')?.value||0)),alert:isService?0:(+$('#pAlert')?.value||5),charge,type:isService?'service':'boutique'}; if(!obj.name) return alert('Nom obligatoire'); if(!eid && planCode(company)==='FREE'){const itemCount=(d.items||[]).filter(i=>i.companyId===cid).length; const cats=new Set((d.items||[]).filter(i=>i.companyId===cid).map(i=>i.cat).filter(Boolean)); if(!cats.has(cat) && cats.size>=1) return alert('Plan FREE : 1 seule catégorie produits OU services est autorisée.'); if(itemCount>=5) return alert('Plan FREE : maximum 5 produits OU 5 services.');} if(d.items.some(i=>i.companyId===cid&&i.id!==eid&&String(i.code||'').toUpperCase()===String(obj.code||'').toUpperCase())) obj.code=uniqueItemCode(d,cid,eid); if(eid){const it=d.items.find(i=>i.id===eid&&i.companyId===cid); if(it) Object.assign(it,obj)}else{d.items.push(Object.assign({id:id('itm')},obj))} save(d); renderDash('stocks')}
function editItem(iid){if(!requireAdmin('La caisse ne peut pas modifier les stocks.')) return;const {d,company}=current(); const i=d.items.find(x=>x.id===iid&&x.companyId===company.id); if(!i) return; show('stocks'); setTimeout(()=>{ $('#pEdit').value=i.id; $('#pCode').value=i.code||uniqueItemCode(d,company.id,i.id); $('#pName').value=i.name||''; if($('#pDetail')) $('#pDetail').value=i.detail||''; $('#pCat').value=i.cat||''; if($('#pType')) $('#pType').value=i.type||categoryKind(i.cat); if($('#pStockType')) $('#pStockType').value=i.stockType||'limited'; $('#pBuy').value=i.buy||0; $('#pSell').value=i.sell||0; if($('#pServicePrice')) $('#pServicePrice').value=i.sell||0; $('#pStock').value=i.stock||0; $('#pAlert').value=i.alert||5; if($('#pCharge')) $('#pCharge').value=isBoutiqueItem(i)?autoBoutiqueChargePercent(i):Number(i.charge||0); toggleChargeField(); toggleStockQuantityField(); window.scrollTo({top:0,behavior:'smooth'});},0)}
function deleteItem(iid){if(!requireAdmin('La caisse ne peut pas supprimer les stocks.')) return;const {d,company}=current(); if(!confirm('Supprimer définitivement cet élément ?')) return; d.items=d.items.filter(i=>!(i.id===iid&&i.companyId===company.id)); save(d); renderDash('stocks')}
function clearItemForm(){['pEdit','pName','pDetail','pBuy','pSell','pServicePrice','pStock','pAlert','pCharge'].forEach(k=>{const el=$('#'+k); if(el) el.value=(k==='pAlert'?5:k==='pStock'?0:k==='pCharge'?30:'')}); const pc=$('#pCat'); if(pc) pc.value=''; const pst=$('#pStockType'); if(pst)pst.value='limited'; toggleChargeField(); const {d,company}=current(); const c=$('#pCode'); if(c)c.value=uniqueItemCode(d,company.id)}
function toggleChargeField(){const cat=$('#pCat')?.value||''; const selectedKind=$('#pCat')?.selectedOptions?.[0]?.dataset?.kind||categoryKind(cat); const hasCat=!!cat; const isService=hasCat&&(selectedKind==='service'); document.querySelectorAll('.itemField').forEach(el=>{el.style.display=hasCat?'flex':'none'}); const detail=$('#serviceDetailField'); if(detail) detail.style.display=(hasCat&&isService)?'flex':'none'; const price=$('#servicePriceField'); if(price) price.style.display=(hasCat&&isService)?'flex':'none'; document.querySelectorAll('.stockTypeOnly').forEach(el=>{el.style.display=(hasCat&&!isService)?'flex':'none'}); document.querySelectorAll('.stockOnly').forEach(el=>{el.style.display=(hasCat&&!isService)?'flex':'none'}); const pt=$('#pType'); if(pt) pt.value=hasCat?(isService?'service':'boutique'):''; toggleStockQuantityField(); updateAutoProductCharge()}
function toggleStockQuantityField(){const st=$('#pStockType')?.value||'limited'; document.querySelectorAll('.stockQtyOnly').forEach(el=>{el.style.display=st==='limited'?'flex':'none'}); const stock=$('#pStock'); if(stock && st==='unlimited') stock.value=0;}
function addObligation(){
  if(!requireAdmin()) return;if(!ensureActiveExerciseEditable()) return;
  const {d,company}=current(); const rows=getObligations(d,company.id);
  const designation=$('#oDesignation').value.trim(), baseType=$('#oBaseType')?.value||'general', editId=$('#oEdit')?.value;
  const amount=+($('#oAmount')?.value||0), percent=+($('#oPercent')?.value||0);
  if(!designation) return alert('Désignation obligatoire');
  let obj={designation,baseType,amount:0,percent:0,targetId:null,targetName:'',itemId:null,provenance:'Des bénéfices généraux'};
  if(baseType==='general'){
    if(!amount) return alert('Montant fixe obligatoire pour les bénéfices généraux');
    obj.amount=amount; obj.percent=0;
  }else if(baseType==='category'){
    const cat=$('#oCategoryTarget')?.value||'';
    if(!cat) return alert('Choisissez la catégorie concernée');
    if(!percent) return alert('Indiquez le pourcentage du bénéfice de cette catégorie');
    obj.percent=percent; obj.targetName=cat; obj.provenance='Catégorie : '+cat;
  }else{
    const iid=$('#oItemTarget')?.value||'';
    const item=d.items.find(i=>i.id===iid&&i.companyId===company.id);
    if(!item) return alert('Choisissez le produit ou service concerné');
    if(!percent) return alert('Indiquez le pourcentage du bénéfice de ce produit/service');
    obj.percent=percent; obj.targetId=item.id; obj.targetName=item.name; obj.itemId=item.id; obj.provenance='Produit / service : '+item.name;
  }
  if(editId){const r=rows.find(x=>x.id===editId); if(r) Object.assign(r,obj)}else{rows.push(Object.assign({id:id('obl')},obj))}
  save(d); renderDash('param')
}
function editObligation(oid){
  if(!requireAdmin()) return;if(!ensureActiveExerciseEditable()) return;
  const {d,company}=current(); const r=getObligations(d,company.id).find(o=>o.id===oid); if(!r) return;
  const baseType=r.baseType || (r.itemId?'item':'general');
  const e=$('#oEdit'); if(e)e.value=r.id;
  $('#oDesignation').value=r.designation||'';
  const bt=$('#oBaseType'); if(bt)bt.value=baseType;
  const cat=$('#oCategoryTarget'); if(cat)cat.value=r.targetName||r.category||'';
  const item=$('#oItemTarget'); if(item)item.value=r.targetId||r.itemId||'';
  $('#oAmount').value=r.amount||'';
  const pc=$('#oPercent'); if(pc)pc.value=r.percent||'';
  const b=$('#oSaveBtn'); if(b)b.textContent='Enregistrer la modification';
  toggleObligationMode(); document.querySelector('#oDesignation')?.scrollIntoView({behavior:'smooth',block:'center'})
}
function deleteObligation(oid){if(!requireAdmin()) return;if(!ensureActiveExerciseEditable()) return;const {d,company}=current(); if(!confirm('Supprimer cette obligation mensuelle ?')) return; d.obligations=d.obligations||{}; d.obligations[company.id]=getObligations(d,company.id).filter(o=>o.id!==oid); save(d); renderDash('param')}
function addContractClient(){if(!ensureActiveExerciseEditable()) return;const {d,company}=current(); if(!assertPlanFeature(company,'contracts','Clients sous contrat réservés aux plans BUSINESS et BUSINESS PLUS.')) return; d.clients=d.clients||[]; const name=$('#ccName').value.trim(); if(!name) return alert('Nom du client obligatoire'); const editId=$('#ccEdit')?.value||''; const obj={companyId:company.id,name,phone:$('#ccPhone').value.trim(),mode:$('#ccMode').value,remise:+$('#ccRemise').value||0,obs:$('#ccObs').value.trim(),updatedAt:new Date().toISOString()}; if(editId){const c=d.clients.find(x=>x.id===editId&&x.companyId===company.id); if(c){Object.assign(c,obj)} }else{d.clients.push(Object.assign({id:id('cli'),createdAt:new Date().toISOString()},obj))} save(d); renderDash('contrats')}
function editContractClient(cid){if(!ensureActiveExerciseEditable()) return;const {d,company}=current(); const c=(d.clients||[]).find(x=>x.id===cid&&x.companyId===company.id); if(!c) return alert('Client introuvable'); $('#ccEdit').value=c.id; $('#ccName').value=c.name||''; $('#ccPhone').value=c.phone||''; $('#ccMode').value=c.mode||'MENSUELLE'; $('#ccRemise').value=Number(c.remise||0); $('#ccObs').value=c.obs||''; const b=$('#ccSaveBtn'); if(b)b.textContent='Enregistrer la modification'; document.querySelector('.contractForm')?.scrollIntoView({behavior:'smooth',block:'center'});}
function deleteContractClient(cid){if(!ensureActiveExerciseEditable()) return;const {d,company}=current(); if(!confirm('Supprimer définitivement ce client contrat ?')) return; d.clients=(d.clients||[]).filter(c=>!(c.id===cid&&c.companyId===company.id)); save(d); renderDash('contrats')}
function findClientSalesByName(name){const {d,company}=current(); const n=String(name||'').toLowerCase(); return (d.sales||[]).filter(s=>s.companyId===company.id&&s.clientType==='contrat'&&isInActiveExercise(s)&&String(s.client||'').toLowerCase().includes(n));}
function generateMonthlyClientInvoiceByName(encodedName){generateMonthlyClientInvoice('', decodeURIComponent(encodedName||''));}
function generateMonthlyClientInvoice(cid='', clientName=''){const {d,company}=current(); const c=cid?(d.clients||[]).find(x=>x.id===cid&&x.companyId===company.id):null; const label=clientName || (c?[c.name,c.phone].filter(Boolean).join(' — '):''); const sales=findClientSalesByName(c?.name||label); if(!sales.length) return alert('Aucune consommation trouvée pour ce client sous contrat.'); const total=sales.reduce((a,b)=>a+Number(b.total||0),0), remise=c?Number(c.remise||0):0, net=total-(total*remise/100); const now=new Date(), ref='FCM-'+now.toISOString().replace(/[-:.TZ]/g,'').slice(0,12); shell(`<div class="g2panel printable"><div class="reportActions no-print"><button onclick="show('contrats')">Retour clients contrat</button><button onclick="window.print()">Imprimer / PDF</button></div><div class="reportBox monthlyInvoice">${freeWatermark(company)}<h1>FACTURE MENSUELLE CLIENT SOUS CONTRAT</h1><h3>${esc(company.name)} — GLOBAL 3 — ${monthsList[getActiveMonth()]} ${getManageYear()}</h3><div class="ficheSeparator"></div><div class="ficheInfoGrid"><div><b>Référence :</b> ${ref}</div><div><b>Client :</b> ${esc(label)}</div><div><b>Date :</b> ${now.toLocaleString('fr-FR')}</div><div><b>Nombre de lignes :</b> ${sales.length}</div><div><b>Total consommation :</b> ${money(total)}</div><div><b>Net à payer :</b> ${money(net)}</div></div><table class="g2table"><tr><th>Date</th><th>Service / produit</th><th>Quantité</th><th>Prix unitaire</th><th>Total</th><th>Observation</th></tr>${sales.map(s=>`<tr><td>${new Date(s.date).toLocaleString('fr-FR')}</td><td>${esc(s.name)}</td><td>${Number(s.qty||1)}</td><td>${money(s.unit||0)}</td><td>${money(s.total||0)}</td><td>${esc(s.id)}</td></tr>`).join('')}<tr class="total"><td colspan="4">TOTAL CONSOMMATION</td><td>${money(total)}</td><td></td></tr><tr class="total"><td colspan="4">REMISE ${remise}%</td><td>${money(total-net)}</td><td></td></tr><tr class="total"><td colspan="4">NET À PAYER</td><td>${money(net)}</td><td></td></tr></table>${qrBlock(ref,company,net,now.toISOString())}<div class="signatureZone"><span>Signature client</span><span>Cachet / Signature entreprise</span></div></div></div>`,'contrats')}


function toggleSaleClientFields(){const t=$('#saleClientType')?.value||'particulier'; const p=$('#saleClientParticulier'), c=$('#saleClientContrat'); if(p)p.classList.toggle('hidden',t!=='particulier'); if(c)c.classList.toggle('hidden',t!=='contrat')}
function resetSaleSelection(){['saleItem','saleName','saleChoiceInfo','saleDetail','salePrice','saleStock','saleAmount'].forEach(k=>{const el=$('#'+k); if(el)el.value=''}); const q=$('#saleQty'); if(q)q.value=1; const f=$('#saleServiceFee'); if(f)f.value=0; const n=$('#saleNote'); if(n)n.value=''; const box=$('#saleAutoFields'); if(box)box.classList.add('hidden')}
function toggleSaleCategory(){
  const sel=$('#saleCat'); const kind=sel?.selectedOptions?.[0]?.dataset?.kind||'';
  const mode=kind==='service'?'service':kind==='boutique'?'boutique':'';
  const m=$('#saleMode'); if(m)m.value=mode;
  const serviceMode=$('#serviceLookupMode'); if(serviceMode)serviceMode.classList.toggle('hidden',!mode);
  const lbl=$('#saleLookupLabel'); if(lbl)lbl.textContent=mode==='boutique'?'2. Sélection du produit':'2. Sélection du service';
  const help=$('#saleLookupHelp'); if(help)help.textContent=mode==='boutique'?'Après le choix d’une catégorie PRODUIT, l’utilisateur peut saisir le code ou sélectionner dans la liste complète des produits enregistrés.':'Après le choix d’une catégorie SERVICE, l’utilisateur peut saisir le code ou sélectionner dans la liste complète des services enregistrés.';
  const lookup=$('#saleServiceLookup'); if(lookup)lookup.value='code';
  const code=$('#saleCodeInput'); if(code)code.value='';
  const list=$('#saleServiceSelect'); if(list)list.innerHTML='<option value="">Choisir un élément enregistré</option>'; const search=$('#saleListSearch'); if(search)search.value=''; const dl=$('#saleCodeSuggestions'); if(dl)dl.innerHTML='';
  resetSaleSelection(); refreshSaleCodeSuggestions(); toggleSaleLookupMode();
}
function toggleSaleLookupMode(){
  const mode=$('#saleMode')?.value||'';
  const lookup=$('#saleServiceLookup')?.value||'code';
  const codeBox=$('#saleCodeBox'), listBox=$('#serviceListBox');
  if(mode){
    if(codeBox)codeBox.classList.toggle('hidden',lookup!=='code');
    if(listBox)listBox.classList.toggle('hidden',lookup!=='list');
    if(lookup==='list') populateSaleItemList();
  }else{
    if(codeBox)codeBox.classList.remove('hidden');
    if(listBox)listBox.classList.add('hidden');
  }
  const code=$('#saleCodeInput'); if(code)code.value='';
  const list=$('#saleServiceSelect'); if(list && lookup!=='list')list.value=''; const search=$('#saleListSearch'); if(search && lookup!=='list')search.value='';
  resetSaleSelection(); refreshSaleCodeSuggestions();
}
function getSaleCandidates(){
  const {d,company}=current(); const cat=$('#saleCat')?.value||''; const mode=$('#saleMode')?.value||'';
  return (d.items||[]).filter(i=>i.companyId===company.id && String(i.cat||'')===cat && (mode==='boutique'?isBoutiqueItem(i):!isBoutiqueItem(i)));
}
function refreshSaleCodeSuggestions(){
  const dl=$('#saleCodeSuggestions'); if(!dl)return;
  const rows=getSaleCandidates();
  dl.innerHTML=rows.map(i=>`<option value="${esc(i.code||'')}">${esc(i.name||'')} — Code ${esc(i.code||'')}</option><option value="${esc(i.name||'')}">Code ${esc(i.code||'')}</option>`).join('');
}
function populateSaleItemList(){
  const mode=$('#saleMode')?.value||''; const list=$('#saleServiceSelect'); if(!list)return;
  const q=String($('#saleListSearch')?.value||'').trim().toLowerCase();
  const rows=getSaleCandidates().filter(i=>!q || String(i.name||'').toLowerCase().includes(q) || String(i.code||'').toLowerCase().includes(q));
  const label=mode==='boutique'?'produit':'service';
  const l1=$('#saleListLabel'); if(l1)l1.textContent='Liste déroulante des '+label+'s enregistrés';
  const h=$('#saleListHelp'); if(h)h.textContent='Recherchez par nom ou code, sélectionnez le '+label+', puis ajoutez-le au panier.';
  list.innerHTML='<option value="">Choisir un '+label+' enregistré</option>'+rows.map(i=>`<option value="${esc(i.id)}">${esc(i.name||label)} — Code ${esc(i.code||'')}</option>`).join('');
}
function applySaleItem(item,mode){
  const set=(k,v)=>{const el=$('#'+k); if(el)el.value=v??''};
  set('saleMode',mode); set('saleItem',item.id); set('saleName',item.name||'');
  set('saleChoiceInfo',mode==='boutique'?`${item.name||''} / Code : ${item.code||''} / ${item.stockType==='unlimited'?'Stock illimité':'Stock : '+Number(item.stock||0)}`:`${item.name||''} / ${item.code||''} / stock`);
  set('saleDetail',mode==='service'?(item.detail||item.cat||'Détail service'):(item.detail||item.cat||'Détail produit'));
  set('salePrice',mode==='boutique'?Number(item.sell||0):'');
  set('saleStock',mode==='boutique'?(item.stockType==='unlimited'?'Stock illimité':Number(item.stock||0)):'Stock non applicable');
  const fee=$('#saleServiceFee'); if(fee) fee.closest('label')?.style && (fee.closest('label').style.display=mode==='service'?'block':'none');
  const stock=$('#saleStock'); if(stock) stock.closest('label')?.style && (stock.closest('label').style.display=mode==='boutique'?'block':'none');
  const price=$('#salePrice'); if(price){price.readOnly=mode==='boutique'; price.placeholder=mode==='boutique'?'Prix de vente unitaire (automatique)':'Prix du service à remplir manuellement';}
  const detail=$('#saleDetail'); if(detail)detail.placeholder=mode==='service'?'Détail Catégorie service':'Détail produit (automatique)';
  const amount=$('#saleAmount'); if(amount)amount.placeholder=mode==='service'?'Valeur vendue = Prix du service + Frais de service':'Valeur vendue automatique';
  const box=$('#saleAutoFields'); if(box)box.classList.remove('hidden'); updateSaleAmount();
}
function findSaleItemByCode(){
  const sel=$('#saleCat'); const cat=sel?.value||''; const term=String($('#saleCodeInput')?.value||'').trim();
  resetSaleSelection(); if(!cat){return alert('Choisissez d’abord une catégorie.')} if(!term) return;
  const q=term.toLowerCase();
  const rows=getSaleCandidates().filter(i=>String(i.code||'').toLowerCase()===q || String(i.name||'').toLowerCase().includes(q));
  if(rows.length===1){ applySaleItem(rows[0],($('#saleMode')?.value||'boutique')); return; }
  if(rows.length>1){ const dl=$('#saleCodeSuggestions'); if(dl)dl.innerHTML=rows.map(i=>`<option value="${esc(i.name||'')}">Code ${esc(i.code||'')}</option><option value="${esc(i.code||'')}">${esc(i.name||'')}</option>`).join(''); }
}
function findSaleItemBySelect(){
  const {d,company}=current(); const sel=$('#saleCat'); const cat=sel?.value||''; const iid=$('#saleServiceSelect')?.value||'';
  resetSaleSelection(); if(!cat)return alert('Choisissez d’abord une catégorie.'); if(!iid)return;
  const mode=$('#saleMode')?.value||'';
  const item=(d.items||[]).find(i=>i.companyId===company.id&&i.id===iid&&String(i.cat||'')===cat&&(mode==='boutique'?isBoutiqueItem(i):!isBoutiqueItem(i)));
  if(!item)return; applySaleItem(item,mode==='boutique'?'boutique':'service');
}
function updateSaleAmount(){
  const m=$('#saleMode')?.value||''; const a=$('#saleAmount'); if(!a) return;
  const {d,company}=current(); const item=d.items.find(i=>i.id===$('#saleItem')?.value&&i.companyId===company.id); const q=Number($('#saleQty')?.value||0);
  if(!item){a.value=''; return;}
  if(m==='boutique'){a.value=q*Number(item.sell||0); return;}
  const servicePrice=Number($('#salePrice')?.value||0), fee=Number($('#saleServiceFee')?.value||0);
  a.value=servicePrice+fee;
}
function getSaleClientLabel(){const t=$('#saleClientType')?.value||'particulier'; if(t==='contrat'){const sel=$('#saleContractClient'); return sel?.selectedOptions?.[0]?.textContent?.trim()||''} const name=$('#saleClientName')?.value?.trim()||''; const phone=$('#saleClientPhone')?.value?.trim()||''; const adr=$('#saleClientAddress')?.value?.trim()||''; return [name,phone,adr].filter(Boolean).join(' / ')}
function openClientContractPopup(){document.querySelector('#clientContractModal')?.classList.remove('hidden')}
function closeClientContractPopup(){document.querySelector('#clientContractModal')?.classList.add('hidden')}
function addContractClientFromSale(){if(!ensureActiveExerciseEditable()) return;const {d,company}=current(); if(!assertPlanFeature(company,'contracts','Clients sous contrat réservés aux plans BUSINESS et BUSINESS PLUS.')) return; d.clients=d.clients||[]; const name=$('#ccNamePopup')?.value.trim(); if(!name) return alert('Nom du client obligatoire'); d.clients.push({id:id('cli'),companyId:company.id,name,phone:$('#ccPhonePopup')?.value.trim()||'',mode:$('#ccModePopup')?.value||'MENSUELLE',remise:+($('#ccRemisePopup')?.value||0),obs:$('#ccObsPopup')?.value.trim()||'',createdAt:new Date().toISOString()}); save(d); closeClientContractPopup(); renderDash('vente')}

function addSale(){
  if(!ensureActiveExerciseEditable()) return;
  const {d,user,company}=current(), cid=company.id, iid=$('#saleItem')?.value;
  let item=d.items.find(i=>i.id===iid&&i.companyId===cid), qty=+($('#saleQty')?.value||1), charges=0;
  const mode=$('#saleMode')?.value||'';
  if(!$('#saleCat')?.value) return alert('Choisissez d’abord une catégorie.');
  if(!item) return alert('Sélectionnez un produit ou un service valide.');
  if(qty<1) return alert('Quantité obligatoire');
  if(mode==='boutique' && item.stockType!=='unlimited' && Number(item.stock||0)<qty) return alert('Stock insuffisant');
  const serviceFee=(!isBoutiqueItem(item)&&mode==='service')?Math.max(0,Number($('#saleServiceFee')?.value||0)):0;
  const note=String($('#saleNote')?.value||'').trim();
  let unit=0,total=0;
  if(isBoutiqueItem(item)||mode==='boutique'){
    unit=Number(item.sell||0); charges=Number(item.buy||0)*qty;
    if(item.stockType!=='unlimited') item.stock=Number(item.stock||0)-qty;
    total=qty*unit;
  }else{
    unit=Math.max(0,Number($('#salePrice')?.value||0));
    if(!unit) return alert('Renseignez le prix du service.');
    const serviceBase=unit; total=serviceBase+serviceFee; charges=serviceBase*(Number(item.charge||0)/100);
  }
  const client=getSaleClientLabel();
  const sid='G3-'+new Date().toISOString().replace(/[-:.TZ]/g,'').slice(0,14)+'-'+Math.floor(Math.random()*90+10);
  d.sales.push({id:sid,companyId:cid,userId:user.id,client,name:item.name,qty,unit,total,serviceFee,charges,profit:total-charges,date:new Date().toISOString(),docSecureLink:secureDocLink(sid),docQr:true,clientType:$('#saleClientType')?.value||'particulier',itemCode:item.code||'',itemId:item.id,category:item.cat||'',saleKind:mode,note});
  save(d);
  logCaisseAction('Ajout au panier','Ligne '+sid+' — '+(item.name||''));
  alert('Produit/service ajouté au panier. Vous pouvez ajouter une autre ligne ou ouvrir le panier pour valider.');
  const code=$('#saleCodeInput'); if(code)code.value=''; const list=$('#saleServiceSelect'); if(list)list.value='';
  resetSaleSelection(); refreshSaleCodeSuggestions(); if($('#saleServiceLookup')?.value==='list') populateSaleItemList();
}
function resetUserPasswordDirect(uid){
  if(!requireAdmin('Réservé à l’administrateur.')) return;
  const {d,company}=current();
  const u=(d.users||[]).find(x=>x.id===uid&&x.companyId===company.id);
  if(!u||u.role!=='caisse') return alert('Réinitialisation refusée : un administrateur d’entreprise peut réinitialiser uniquement un compte Caisse. Pour un compte Administrateur, contactez le Super Admin GLOBAL3.');
  if(!confirm('Réinitialiser le mot de passe de '+(u.name||u.email)+' ?')) return;
  const temp=makeTempPassword();
  u.password=temp; u.status='active'; u.mustChangePassword=true;
  resetLoginAttempts(u.email);
  save(d);
  alert('Nouveau mot de passe temporaire :\n\n'+temp+'\n\nÀ communiquer à l’utilisateur. Il devra le changer à la prochaine connexion.');
  renderDash('param');
}
function addUser(){if(!requireAdmin('La caisse ne peut pas créer ni voir les mots de passe des utilisateurs.')) return;const {d,company}=current(); if(!assertPlanFeature(company,'multi_users','Le multi-utilisateur est réservé aux plans BUSINESS et BUSINESS PLUS.')) return; if(!canCreateMoreUsers(company,d)) return alert('Limite utilisateurs atteinte pour le plan '+planDef(company).statut+' : '+userLimitLabel(company)+' utilisateur(s).'); const email=$('#uEmail').value.trim().toLowerCase(); if(d.users.some(u=>u.companyId===company.id&&u.email===email)) return alert('Email déjà utilisé'); d.users.push({id:id('usr'),companyId:company.id,name:$('#uName').value,email,password:$('#uPass').value||'1234',role:$('#uRole').value,status:'active',sessionMinutes:0,caisseStartTime:$('#uRole').value==='caisse'?normalizeHour($('#uStart')?.value,'07:00'):'',caisseEndTime:$('#uRole').value==='caisse'?normalizeHour($('#uEnd')?.value,'22:00'):'',createdAt:new Date().toISOString()}); save(d); renderDash('param')}
function blockUser(uid){const d=seed(), u=d.users.find(x=>x.id===uid); if(u)u.status='blocked'; save(d); renderDash('param')}

function superPasswordResetRequestsBox(){
  const d=seed();
  const rows=(d.passwordResetRequests||[]).filter(r=>r.role==='admin').slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  return `<div class="superTableWrap"><table class="superTable"><thead><tr><th>Date</th><th>Entreprise</th><th>Administrateur</th><th>Contact</th><th>Motif</th><th>Statut</th><th>Action</th></tr></thead><tbody>${rows.map(r=>{const c=(d.companies||[]).find(x=>x.id===r.companyId); return `<tr><td>${new Date(r.createdAt).toLocaleString('fr-FR')}</td><td>${esc(c?.name||'-')}</td><td><b>${esc(r.userName||r.email)}</b><br><small>${esc(r.email||'')}</small></td><td>${esc(r.phone||'')}</td><td>${esc(r.reason||'')}</td><td>${esc(r.status||'')}</td><td>${r.status==='pending'?`<button class="detailsBtn" onclick="resetPasswordRequestBySuper('${r.id}')">Générer mot de passe</button>`:'<span class="statusPill active">traité</span>'}</td></tr>`}).join('')||'<tr><td colspan="7">Aucune demande administrateur en attente.</td></tr>'}</tbody></table></div>`;
}
function resetPasswordRequestBySuper(rid){
  const {d,user}=current();
  if(user?.role!=='superadmin') return alert('Réservé au Super Admin GLOBAL3.');
  const r=(d.passwordResetRequests||[]).find(x=>x.id===rid && x.role==='admin');
  if(!r) return alert('Demande administrateur introuvable.');
  const u=(d.users||[]).find(x=>x.id===r.userId && x.role==='admin');
  if(!u) return alert('Compte administrateur introuvable.');
  const temp=makeTempPassword();
  u.password=temp; u.status='active'; u.mustChangePassword=true;
  r.status='done'; r.doneAt=new Date().toISOString(); r.doneBy=user.id;
  resetLoginAttempts(u.email);
  save(d);
  alert('Mot de passe temporaire généré pour l’administrateur '+(u.name||u.email)+' :\n\n'+temp+'\n\nL’administrateur devra le changer à la prochaine connexion.');
  renderSuper();
}
function superResetAdminPassword(uid){
  const {d,user}=current();
  if(user?.role!=='superadmin') return alert('Réservé au Super Admin GLOBAL3.');
  const u=(d.users||[]).find(x=>x.id===uid && x.role==='admin');
  if(!u) return alert('Compte administrateur introuvable.');
  if(!confirm('Générer un mot de passe temporaire pour cet administrateur ?')) return;
  const temp=makeTempPassword();
  u.password=temp; u.status='active'; u.mustChangePassword=true;
  resetLoginAttempts(u.email);
  save(d);
  alert('Mot de passe temporaire généré pour '+(u.name||u.email)+' :\n\n'+temp+'\n\nChangement obligatoire à la prochaine connexion.');
  closeSuperModal(); showCompanyDetails(u.companyId);
}
function renderSuper(){const {d,user}=current(); const ca=d.sales.reduce((a,b)=>a+b.total,0); const active=d.companies.filter(c=>statusCompany(c)==='active'||statusCompany(c)==='trial').length; const expired=d.companies.filter(c=>statusCompany(c)==='expired').length; app.innerHTML=`<div class="superShell"><aside class="superSide"><div class="superBrand"><div class="superLogo">MS</div><div><h2>MEGA SERVICES</h2><p>Super Admin GLOBAL 3</p></div></div><div class="superMenu"><button class="active" onclick="renderSuper()">📊 Vue générale</button><button onclick="exportData()">📤 Exporter données</button><button class="danger" onclick="logout()">🚪 Déconnexion</button></div><div class="superNote">Gestion centrale des entreprises, abonnements, utilisateurs et chiffres déclarés.</div></aside><main class="superMain"><div class="superHero"><div><span class="superKicker">Administration centrale</span><h1>Gestion professionnelle des entreprises inscrites</h1><p>Suivi des abonnements, contrôle des statuts, chiffre d’affaires et actions rapides MEGA SERVICES.</p></div><button class="superExport" onclick="exportData()">📤 Exporter données</button></div><div class="superStats"><div class="superStat"><span>🏢</span><small>Entreprises</small><b>${d.companies.length}</b></div><div class="superStat"><span>✅</span><small>Actives</small><b>${active}</b></div><div class="superStat"><span>⏳</span><small>Expirées</small><b>${expired}</b></div><div class="superStat"><span>💰</span><small>CA déclaré</small><b>${money(ca)}</b></div></div><section class="superPanel"><div class="superPanelHead"><div><h2>Entreprises inscrites</h2><p>Liste simplifiée : cliquez sur <b>Voir détails</b> devant chaque entreprise pour ouvrir la fiche complète avec les actions.</p></div><span>${d.companies.length} entreprise(s)</span></div><div class="superTableWrap"><table class="superTable superCompanyList"><thead><tr><th>Entreprise</th><th>Responsable</th><th>Abonnement</th><th>CA déclaré</th><th>Fiche complète</th></tr></thead><tbody>${d.companies.map(c=>{let s=d.sales.filter(x=>x.companyId===c.id).reduce((a,b)=>a+b.total,0), st=statusCompany(c); return `<tr><td><div class="companyNameLine"><button class="detailsBtn" onclick="showCompanyDetails('${c.id}')">Voir détails</button><strong>${esc(c.name)}</strong></div></td><td>${esc(c.owner)}</td><td><span class="statusPill ${st}">${st}</span><br><small>${esc(planDef(c).label)} — Fin : ${esc(c.subscriptionEnd)}</small></td><td><b>${money(s)}</b></td><td><button class="detailsBtn wide" onclick="showCompanyDetails('${c.id}')">Ouvrir la fiche</button></td></tr>`}).join('')}</tbody></table></div></section><section class="superPanel"><div class="superPanelHead"><div><h2>Réinitialisation mots de passe Administrateur</h2><p>Règle de sécurité : seul le Super Admin GLOBAL3 peut réinitialiser un compte Administrateur d’entreprise.</p></div></div>${superPasswordResetRequestsBox()}</section></main></div>`}

function showCompanyDetails(cid){const d=seed(), c=d.companies.find(x=>x.id===cid); if(!c)return; const us=d.users.filter(u=>u.companyId===c.id), sales=d.sales.filter(x=>x.companyId===c.id), pay=d.payments.filter(x=>x.companyId===c.id); const ca=sales.reduce((a,b)=>a+b.total,0), articles=sales.reduce((a,b)=>a+(Number(b.qty)||0),0), st=statusCompany(c); const old=document.querySelector('.superModalBackdrop'); if(old)old.remove(); const box=document.createElement('div'); box.className='superModalBackdrop'; box.innerHTML=`<div class="superCompanyModal"><button class="superClose" onclick="closeSuperModal()">×</button><div class="companyModalHead"><div><span class="superKicker">Fiche entreprise</span><h2>${esc(c.name)}</h2><p>Informations d’inscription, abonnement, utilisateurs, chiffre d’affaires et gestion des accès.</p></div><span class="statusPill ${st}">${st}</span></div><div class="companyDetailGrid"><div><small>Responsable</small><b>${esc(c.owner)}</b></div><div><small>Téléphone</small><b>${esc(c.phone)}</b></div><div><small>Email</small><b>${esc(c.email)}</b></div><div><small>Type de commerce</small><b>${esc(c.businessType)}</b></div><div><small>Plan</small><b>${esc(c.plan)}</b></div><div><small>Début abonnement</small><b>${esc(c.subscriptionStart||'-')}</b></div><div><small>Fin abonnement</small><b>${esc(c.subscriptionEnd||'-')}</b></div><div><small>Utilisateurs</small><b>${us.length}</b></div><div><small>Ventes réalisées</small><b>${sales.length}</b></div><div><small>Articles vendus</small><b>${articles}</b></div><div><small>Chiffre d’affaires</small><b>${money(ca)}</b></div><div><small>Paiements enregistrés</small><b>${pay.length}</b></div></div><h3>Utilisateurs du compte</h3><div class="miniList">${us.length?us.map(u=>`<div><b>${esc(u.name)}</b><span>${esc(u.role)} — ${esc(u.email)} — ${esc(u.status||'active')}${u.mustChangePassword?' — mot de passe temporaire':''}</span>${u.role==='admin'?`<button class="detailsBtn" onclick="superResetAdminPassword('${u.id}')">Réinitialiser admin</button>`:''}</div>`).join(''):'<em>Aucun utilisateur enregistré.</em>'}</div>${planActivationButtons(c.id,planCode(c))}<div class="superModalActions"><button onclick="renewCompany('${c.id}');closeSuperModal()">Renouveler</button><button class="soft" onclick="setCompanyStatus('${c.id}','suspended');closeSuperModal()">Suspendre</button><button class="danger" onclick="setCompanyStatus('${c.id}','blocked');closeSuperModal()">Bloquer</button><button class="ok" onclick="setCompanyStatus('${c.id}','active');closeSuperModal()">Activer</button></div></div>`; document.body.appendChild(box)}
function closeSuperModal(){const m=document.querySelector('.superModalBackdrop'); if(m)m.remove()}

function renewCompany(cid){const d=seed(), c=d.companies.find(x=>x.id===cid), days=Number(prompt('Nombre de jours ?', '30')||0), amount=Number(prompt('Montant payé ?', '0')||0); if(!c||!days)return; c.status='active'; c.plan='Abonnement '+days+' jours'; c.subscriptionStart=today(); c.subscriptionEnd=new Date(Date.now()+days*86400000).toISOString().slice(0,10); d.payments.push({id:id('pay'),companyId:cid,amount,plan:c.plan,date:new Date().toISOString()}); save(d); renderSuper()}
function setCompanyStatus(cid,st){const d=seed(), c=d.companies.find(x=>x.id===cid); if(c)c.status=st; save(d); renderSuper()}
function exportData(){if(!requireAdmin('La caisse ne peut pas exporter toute la base de données.')) return;const blob=new Blob([JSON.stringify(seed(),null,2)],{type:'application/json'}), a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='global3-sauvegarde.json'; a.click()}
window.addEventListener('error',e=>{app.innerHTML='<div class="wrap"><div class="card"><h1>GLOBAL 3</h1><p>Une erreur a été détectée, mais la page n’est pas blanche.</p><pre>'+esc(e.message)+'</pre><button onclick="cloudStart()">Réessayer</button></div></div>'});
cloudStart();



function availableSubscriptionPlansHTML(){
  const plans=[
    {code:'FREE',name:'PLAN GRATUIT — FREE',price:0,status:'FREE',tag:'Idéal pour commencer',dest:['Petits commerces','Débutants','Test de la plateforme'],features:['1 seule catégorie autorisée','Maximum 5 produits OU 5 services','1 utilisateur admin uniquement','Vente simple','Gestion basique','Historique ventes','Impression facture','Rapport simple']},
    {code:'BUSINESS',name:'PLAN BUSINESS',price:3500,status:'BUSINESS',tag:'PME & boutiques',dest:['PME','Boutiques','Entreprises de services'],features:['Catégories limitées','Produits limités','Services limités','Multi-utilisateurs limités','Gestion avancée','Rapports détaillés','Facturation professionnelle','Clients sous contrat']},
    {code:'BUSINESS_PLUS',name:'PLAN BUSINESS PLUS',price:5500,status:'BUSINESS_PLUS',tag:'Premium + marketplace',dest:['Grandes entreprises','Commerces premium','Entreprises voulant vendre publiquement'],features:['Tout BUSINESS','Marketplace intégré','Publication produits/services','Boutique publique moderne','Référencement dans GLOBAL MARKET','Support prioritaire','Fonctionnalités premium futures']}
  ];
  return `<div class="g2panel subscriptionPlansBox"><div class="subscriptionPlansHead"><div><h3>Plans d’abonnement disponibles</h3><p>Choisissez un plan puis cliquez sur <b>Acheter</b> pour ouvrir le formulaire de paiement.</p></div><span>GLOBAL 3</span></div><div class="subscriptionPlansGrid">${plans.map(p=>`<article class="subscriptionPlanCard ${p.code==='BUSINESS_PLUS'?'premiumPlan':''}"><div class="planTopLine"><span>${esc(p.tag)}</span><b>${esc(p.status)}</b></div><h2>${esc(p.name)}</h2><div class="planPrice">${money(p.price)} <small>/ mois</small></div><p class="planDest"><b>Destiné à :</b> ${p.dest.map(esc).join(' • ')}</p><ul>${p.features.map(f=>`<li>✅ ${esc(f)}</li>`).join('')}</ul>${p.code==='FREE'?`<button class="freePlanBtn" disabled>Déjà activé à l’inscription</button>`:`<button class="buyPlanBtn" onclick="openSubscriptionPayment('${p.code}')">Acheter</button>`}</article>`).join('')}</div></div>`;
}
function openSubscriptionPayment(code){
  if(code==='FREE'){alert('Le plan FREE est activé automatiquement à la première inscription de l’entreprise. Aucun achat n’est nécessaire.');return;}
  const {company}=current(); const plan=GLOBAL3_PLANS[code]||GLOBAL3_PLANS.FREE;
  const ticket='G3-'+today().replaceAll('-','')+'-'+randomPart(5); const amount=Number(plan.price||0);
  const usdRate=600;
  const amountUsd=Math.ceil((amount/usdRate)*100)/100;
  const wave='https://pay.wave.com/m/M_ci_Enx-2JNAklk-/c/ci/?amount='+amount;
  const usdt='TELcLXo2sFUEnzVTJnX25dvanqca6VLwyM';
  const usdtPayload='USDT TRC20 | Adresse: '+usdt+' | Montant: '+amountUsd+' USD | Ticket: '+ticket;
  const qr=(data)=>'https://api.qrserver.com/v1/create-qr-code/?size=190x190&margin=8&data='+encodeURIComponent(data);
  const old=document.querySelector('.subscriptionPaymentBackdrop'); if(old)old.remove();
  const box=document.createElement('div'); box.className='subscriptionPaymentBackdrop';
  box.innerHTML=`<div class="subscriptionPaymentModal"><button class="subscriptionClose" onclick="this.closest('.subscriptionPaymentBackdrop').remove()">×</button><div class="paymentHero"><div><span>GLOBAL3 • Commande & Paiement</span><h2>${esc(plan.label)}</h2><p>Vérifiez les informations, sélectionnez le moyen de paiement puis le QR Code correspondant s’affichera.</p></div><b id="g3payHeroAmount">${money(amount)}</b></div><div class="paymentGrid"><label>N° de ticket<input id="g3payTicket" value="${ticket}" readonly></label><label>Entreprise<input id="g3payCompany" value="${esc(company?.name||'')}" readonly></label><label>Nom complet<input id="g3payName" placeholder="Nom du responsable"></label><label>WhatsApp / Téléphone<input id="g3payPhone" placeholder="Ex : 0777041790"></label><label>Pack choisi<input value="${esc(plan.label)}" readonly></label><label>Montant à payer<input id="g3payAmountDisplay" value="${money(amount)}" readonly></label></div><div class="paymentSummary"><h3>Résumé de la commande</h3><p><b>Produit :</b> GLOBAL 3 — ${esc(plan.label)}</p><p><b>Code pack :</b> ${esc(plan.code)}</p><p><b>Mode d’accès :</b> Activation par Super Admin après validation.</p><p><b>Montant FCFA :</b> ${money(amount)}</p><p><b>Montant USDT TRC20 :</b> ${amountUsd} $</p></div><div class="paymentMethodSelect"><h3>Choisir le moyen de paiement</h3><div><button type="button" onclick="selectSubscriptionPaymentMethod('wave')">Wave Côte d’Ivoire</button><button type="button" onclick="selectSubscriptionPaymentMethod('usdt')">USDT TRC20</button></div><small>Sélectionnez d’abord un moyen de paiement pour afficher uniquement son QR Code.</small></div><div class="paymentChoices paymentQrChoices"><div id="g3payWaveBox" class="payQrPanel" style="display:none"><h4>Paiement Wave Côte d’Ivoire</h4><div class="qrPayBox"><img src="${qr(wave)}" alt="QR Code Paiement Wave"><p>Montant : <b>${money(amount)}</b><br>Scannez ce QR Code pour ouvrir le paiement Wave.</p></div><a href="${wave}" target="_blank" rel="noopener">Ouvrir Wave</a></div><div id="g3payUsdtBox" class="payQrPanel" style="display:none"><h4>USDT TRC20</h4><div class="qrPayBox"><img src="${qr(usdtPayload)}" alt="QR Code USDT TRC20"><p>Montant à payer : <b>${amountUsd} $</b><br>Réseau : <b>TRC20</b><br>Adresse : ${esc(usdt)}</p></div><button onclick="navigator.clipboard&&navigator.clipboard.writeText('${usdt}')">Copier l’adresse</button></div></div><div class="paymentFinal"><input type="hidden" id="g3payMethod" value=""><label>Référence de transaction*<input id="g3payRef" placeholder="Référence Wave / USDT"></label><label>Note complémentaire<textarea id="g3payNote" placeholder="Facultatif"></textarea></label><button onclick="sendSubscriptionPaymentWhatsApp('${plan.code}','${ticket}',${amount},${amountUsd})">J’ai payé</button><small>Les informations de commande seront envoyées au support MEGA SERVICES par WhatsApp.</small></div></div>`;
  document.body.appendChild(box);
}
function selectSubscriptionPaymentMethod(method){
  const waveBox=$('#g3payWaveBox'), usdtBox=$('#g3payUsdtBox'), methodInput=$('#g3payMethod'), amountInput=$('#g3payAmountDisplay'), hero=$('#g3payHeroAmount');
  if(methodInput) methodInput.value=method;
  if(waveBox) waveBox.style.display=method==='wave'?'block':'none';
  if(usdtBox) usdtBox.style.display=method==='usdt'?'block':'none';
  document.querySelectorAll('.paymentMethodSelect button').forEach(b=>b.classList.remove('activePayMethod'));
  const active=[...document.querySelectorAll('.paymentMethodSelect button')].find(b=>method==='wave'?b.textContent.includes('Wave'):b.textContent.includes('USDT'));
  if(active) active.classList.add('activePayMethod');
  const usdText=document.querySelector('#g3payUsdtBox .qrPayBox b')?.textContent||'';
  const fcfaText=document.querySelector('#g3payWaveBox .qrPayBox b')?.textContent||'';
  if(method==='usdt'){ if(amountInput) amountInput.value=usdText; if(hero) hero.textContent=usdText; }
  if(method==='wave'){ if(amountInput) amountInput.value=fcfaText; if(hero) hero.textContent=fcfaText; }
}
function sendSubscriptionPaymentWhatsApp(code,ticket,amount,amountUsd){
  const {company}=current(); const plan=GLOBAL3_PLANS[code]||GLOBAL3_PLANS.FREE;
  const name=($('#g3payName')?.value||'').trim(), phone=($('#g3payPhone')?.value||'').trim(), ref=($('#g3payRef')?.value||'').trim(), note=($('#g3payNote')?.value||'').trim(), method=($('#g3payMethod')?.value||'').trim();
  if(!method){alert('Veuillez d’abord sélectionner le moyen de paiement.');return;}
  if(!name||!phone||!ref){alert('Veuillez renseigner le nom, le téléphone et la référence de transaction.');return;}
  const methodLabel=method==='usdt'?'USDT TRC20':'Wave Côte d’Ivoire';
  const amountLabel=method==='usdt'?(amountUsd+' $') : money(amount);
  const msg=`Bonjour MEGA SERVICES, je viens de payer un abonnement GLOBAL 3.%0A%0AEntreprise : ${encodeURIComponent(company?.name||'')}%0AResponsable : ${encodeURIComponent(name)}%0ATéléphone : ${encodeURIComponent(phone)}%0ATicket : ${encodeURIComponent(ticket)}%0APack : ${encodeURIComponent(plan.label)}%0AStatut demandé : ${encodeURIComponent(plan.statut)}%0AMoyen de paiement : ${encodeURIComponent(methodLabel)}%0AMontant : ${encodeURIComponent(amountLabel)}%0ARéférence transaction : ${encodeURIComponent(ref)}%0ANote : ${encodeURIComponent(note||'-')}%0A%0AMerci de valider mon abonnement.`;
  window.open('https://wa.me/'+supportPhone+'?text='+msg,'_blank');
}

function printPlanPaymentReceipt(paymentId){
  const {d,company}=current();
  const p=(d.payments||[]).find(x=>x.id===paymentId&&x.companyId===company.id);
  if(!p){alert('Paiement introuvable.');return;}
  const dt=p.date?new Date(p.date).toLocaleString('fr-FR'):new Date().toLocaleString('fr-FR');
  const ref=esc(p.ref||p.id||'');
  const plan=esc(p.plan||company.plan||planDef(company).label);
  const html=`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Reçu abonnement ${ref}</title><style>
  @page{size:A4 portrait;margin:0}*{box-sizing:border-box}body{margin:0;background:#f3f7f6;font-family:Arial,Helvetica,sans-serif;color:#123}.toolbar{position:fixed;top:12px;right:12px;display:flex;gap:8px}.toolbar button{border:0;border-radius:10px;padding:11px 14px;font-weight:900;cursor:pointer;background:#00625d;color:#fff}.receipt{width:210mm;min-height:297mm;margin:0 auto;background:#fff;padding:14mm;position:relative;overflow:hidden}.top{display:flex;justify-content:space-between;gap:12mm;border-bottom:2px solid #00625d;padding-bottom:8mm}.brand h1{margin:0;color:#00625d;font-size:28px}.brand p{margin:6px 0 0;color:#555}.badge{background:#00625d;color:#fff;border-radius:18px;padding:10px 16px;height:max-content;font-weight:900}.title{text-align:center;margin:16mm 0 10mm}.title h2{font-size:30px;margin:0;color:#062b29}.title p{margin:8px 0 0;color:#777}.grid{display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin-bottom:10mm}.box{border:1px solid #d9e4e2;border-radius:14px;padding:7mm;background:#fbfefd}.box small{display:block;color:#667;margin-bottom:4px}.box b{font-size:17px;color:#102b2a}.amount{border-radius:18px;padding:10mm;background:#062b29;color:#fff;display:flex;justify-content:space-between;align-items:center;margin:8mm 0}.amount span{font-size:15px;color:#d7eee9}.amount b{font-size:32px}.foot{display:grid;grid-template-columns:1fr 1fr;gap:12mm;margin-top:18mm}.sign{border-top:1px solid #222;text-align:center;padding-top:4mm;color:#333}.wave{position:absolute;left:0;right:0;bottom:0;height:18mm;background:#00625d;border-top:5px solid #d6a21b}@media print{body{background:#fff}.toolbar{display:none}.receipt{margin:0;width:210mm;min-height:297mm}}
  </style></head><body><div class="toolbar"><button onclick="window.print()">Imprimer / PDF</button><button onclick="window.close()">Fermer</button></div><main class="receipt"><div class="top"><div class="brand"><h1>GLOBAL 3</h1><p>MEGA SERVICES SARL U — Reçu officiel d’abonnement</p></div><div class="badge">REÇU DE PAIEMENT</div></div><div class="title"><h2>Reçu abonnement</h2><p>Référence : <b>${ref}</b></p></div><div class="grid"><div class="box"><small>Entreprise</small><b>${esc(company.name||'')}</b></div><div class="box"><small>Responsable</small><b>${esc(company.owner||'')}</b></div><div class="box"><small>Plan payé</small><b>${plan}</b></div><div class="box"><small>Date du paiement</small><b>${esc(dt)}</b></div><div class="box"><small>Statut</small><b>${esc(p.status||'Payé')}</b></div><div class="box"><small>Moyen / observation</small><b>${esc(p.method||'-')}</b></div></div><div class="amount"><span>Montant reçu</span><b>${money(p.amount||0)}</b></div><div class="foot"><div class="sign">Signature client</div><div class="sign">Cachet / Signature GLOBAL 3</div></div><div class="wave"></div></main></body></html>`;
  const w=window.open('','_blank'); if(!w){alert('Autorisez les popups pour imprimer le reçu.');return;} w.document.open(); w.document.write(html); w.document.close(); setTimeout(()=>w.focus(),200);
}

function showSubscriptionPage(){
  const {d,user,company}=current(); if(!user||user.role!=='admin') return alert('Accès réservé à l’administrateur entreprise.');
  const users=(d.users||[]).filter(u=>u.companyId===company.id); const info=getSubscriptionInfo(company,users);
  const payments=(d.payments||[]).filter(p=>p.companyId===company.id);
  shell(`<section class="section active"><div class="g2panel subscriptionHero"><div><h2><span></span> Mon abonnement</h2><p class="sub">Espace client entreprise : suivi de l’abonnement, renouvellement, support et fonctionnalités actives.</p></div></div>${accountNav('subscription')}
  <div class="subscriptionGrid">
    <div class="subCard"><small>Type d’abonnement</small><b>${esc(planDef(company).label)}</b></div>
    <div class="subCard"><small>Statut</small><b>${esc(planStatusText(company))}</b></div>
    <div class="subCard"><small>Date d’activation</small><b>${esc(company.subscriptionStart||company.createdAt||'')}</b></div>
    <div class="subCard"><small>Date d’expiration</small><b>${esc(company.subscriptionEnd||'')}</b></div>
    <div class="subCard"><small>Nombre d’utilisateurs</small><b>${info.users}</b></div>
    <div class="subCard"><small>Durée restante</small><b>${info.left} jour(s)</b></div>
  </div>
  ${availableSubscriptionPlansHTML()}
  <div class="g2panel"><h3>Historique paiements</h3><table class="g2table"><tr><th>Date</th><th>Référence</th><th>Plan</th><th>Montant</th><th>Statut</th><th>Reçu</th></tr>${payments.map(p=>`<tr><td>${esc(p.date||'')}</td><td>${esc(p.ref||p.id||'')}</td><td>${esc(p.plan||company.plan||'')}</td><td>${money(p.amount||0)}</td><td>${esc(p.status||'Payé')}</td><td><button class="btn2" onclick="printPlanPaymentReceipt('${p.id}')">Tirer le reçu</button></td></tr>`).join('')||'<tr><td colspan="6">Aucun paiement enregistré pour le moment.</td></tr>'}</table></div>
  <div class="subscriptionActions subscriptionSupportOnly"><button class="supportContactBtn" onclick="openSupportWhatsApp()">Contacter le support</button></div></section>`,'account');
}

function showMarketplacePage(){if(isCaisse()) return alert('Accès interdit : la caisse ne peut pas administrer la marketplace.');
  const {d,user,company}=current();
  if(!user) return renderLogin();
  if(!assertPlanFeature(company,'marketplace','Marketplace et boutique publique réservées au plan BUSINESS PLUS.')) return renderDash('home');
  const cid=company.id;
  d.marketItems=d.marketItems||[]; d.orders=d.orders||[]; save(d);
  const items=d.marketItems.filter(i=>i.companyId===cid);
  const products=items.filter(i=>i.type!=='service');
  const orders=d.orders.filter(o=>o.companyId===cid).slice().reverse();
  const recentItems=items.slice().reverse().slice(0,5);
  const totalStock=products.reduce((a,b)=>a+Number(b.stock||0),0);
  const caOrders=orders.reduce((a,b)=>a+Number(b.total||0),0);
  shell(`<section class="section active marketplacePage marketplaceClean">
    <div class="mkTopHero">
      <div class="mkBrandBlock">
        <div class="mkLogoRound">G3</div>
        <div>
          <p class="eyebrow">GLOBAL3 ERP • MARKETPLACE • PME</p>
          <h1>Marketplace</h1>
          <h3>Boutique publique premium <span>séparée du stock entreprise</span></h3>
          <p>Le stock marketplace est autonome : il ne modifie pas le stock interne utilisé par la caisse, les ventes et les rapports de l’entreprise.</p>
        </div>
      </div>
      <div class="mkShopCard">
        <b>Ma Boutique</b><small>Boutique officielle</small>
        <span>${esc(marketplaceUrl(company))}</span>
        <div class="mkHeroBtns"><button onclick="openPublicShop()">Voir boutique publique</button><button class="darkBtn" onclick="shareText('${marketplaceUrl(company)}')">Partager le lien</button></div>
      </div>
      <div class="mkQrCard"><div class="mkFakeQr"></div><b>QR Code boutique</b><small>Scannez pour visiter</small></div>
      <div class="mkSubCard"><small>Abonnement</small><b>BUSINESS</b><span>Expire le ${esc(company.subscriptionEnd||'28/12/2025')}</span><button onclick="showSubscriptionPage()">Gérer abonnement</button></div>
    </div>

    <div class="mkStatsRow">
      <div><i>👁</i><small>Vues boutique</small><b>2 458</b><span>+18% ce mois</span></div>
      <div><i>📦</i><small>Produits en ligne</small><b>${items.length}</b><span>Stock : ${totalStock}</span></div>
      <div><i>🛒</i><small>Commandes</small><b>${orders.length}</b><span>+${Math.min(12,orders.length)} ce mois</span></div>
      <div><i>💼</i><small>Chiffre d’affaires</small><b>${money(caOrders)}</b><span>Marketplace</span></div>
      <div><i>⭐</i><small>Avis clients</small><b>4.8/5</b><span>★★★★★</span></div>
      <div><i>🧺</i><small>Panier moyen</small><b>${orders.length?money(caOrders/orders.length):money(0)}</b><span>par commande</span></div>
    </div>

    <div class="mkMainGrid">
      <div class="mkPanel mkAddPanel" id="marketFormPanel">
        <h2>Ajouter un produit / service</h2>
        <input type="hidden" id="mkEdit">
        <div class="mkAddContent">
          <label class="mkUploadBox"><input type="file" accept="image/*" onchange="previewMkImage(event)"><div id="mkImgPreview">☁️</div><span>Cliquer ou glisser une image</span><small>PNG, JPG max 2Mo</small></label>
          <div class="mkFormGrid">
            <label>Nom du produit / service<input id="mkName" placeholder="Ex : Ordinateur Portable HP 250 G9"></label>
            <label>Catégorie<input id="mkCat" placeholder="Sélectionner une catégorie"></label>
            <label>Type<select id="mkType" onchange="toggleMarketType()"><option value="product">Produit</option><option value="service">Service</option></select></label>
            <label>Prix de vente (FCFA)<input id="mkPrice" type="number" min="0" value="0"></label>
            <label class="mkStockField">Stock marketplace<input id="mkStock" type="number" min="0" value="0"></label>
            <label>Promotion / badge<input id="mkPromo" placeholder="-10%, Nouveau, Promo"></label>
            <label class="full">Description courte<input id="mkDesc" placeholder="Petit texte commercial visible aux clients"></label>
            <div class="mkFormActions"><button onclick="saveMarketItem()">Enregistrer</button><button class="btn2" onclick="clearMarketForm()">Enregistrer & Ajouter autre</button></div>
          </div>
        </div>
      </div>

      <div class="mkPanel">
        <div class="mkPanelHead"><h2>Produits récents</h2><a onclick="document.querySelector('#marketSearch')?.focus()">Voir tout</a></div>
        <div class="mkRecentList">${recentItems.map(i=>marketRecentRow(i)).join('')||'<p class="notice">Aucun produit récent. Ajoutez votre première publication.</p>'}</div>
      </div>

      <div class="mkPanel mkOrdersPanel">
        <div class="mkPanelHead"><h2>Commandes récentes</h2><a>Voir tout</a></div>
        <table class="mkOrdersTable"><tr><th>N° COMMANDE</th><th>CLIENT</th><th>MONTANT</th><th>STATUT</th><th>DATE</th></tr>${orders.slice(0,5).map(o=>`<tr><td>#${esc(o.id||'CMD')}</td><td>${esc(o.client||'Client')}</td><td>${money(o.total||0)}</td><td><span class="mkStatus">${esc(o.delivery||'En attente')}</span></td><td>${new Date(o.date).toLocaleDateString('fr-FR')}</td></tr>`).join('')||'<tr><td colspan="5">Aucune commande récente.</td></tr>'}</table>
        <button class="mkFullBtn">Gérer toutes les commandes</button>
      </div>
    </div>

    <div class="mkPanel mkCatalogPanel">
      <div class="mkCatalogTop"><h2>Catalogue Marketplace</h2><input class="marketSearch" id="marketSearch" placeholder="Rechercher un produit..." oninput="filterMarketCards()"><button class="btn2">Filtres</button><select><option>Plus récents</option><option>Prix croissant</option><option>En ligne</option></select></div>
      <div class="marketCatalog mkCatalogCards">${items.map(i=>marketItemCard(i)).join('')||'<p class="notice">Aucune publication marketplace. Ajoutez vos articles dans “Ajouter un produit / service”.</p>'}</div>
    </div>
  </section>`,'marketplace');
}
function mkProductVisual(i){const n=(i.name||'').toLowerCase(); if(n.includes('imprim')) return '🖨️'; if(n.includes('souris')) return '🖱️'; if(n.includes('clé')||n.includes('usb')) return '💾'; if(n.includes('casque')||n.includes('audio')) return '🎧'; if(n.includes('montre')) return '⌚'; if(n.includes('phone')||n.includes('portable')||n.includes('laptop')||n.includes('ordinateur')) return '💻'; if((i.type||'product')==='service') return '🛠️'; return '📦'}
function marketRecentRow(i){const rupture=(i.type!=='service'&&Number(i.stock||0)<=0); return `<div class="mkRecentRow"><div class="mkThumb">${mkProductVisual(i)}</div><div><b>${esc(i.name)}</b><small>${esc(i.cat||'Sans catégorie')}</small></div><strong>${money(i.price||0)}<small>Stock : ${Number(i.stock||0)}</small></strong><span class="${rupture?'mkRupture':'mkOnline'}">${rupture?'RUPTURE':'EN LIGNE'}</span><button class="miniBtn" onclick="editMarketItem('${i.id}')">✎</button><button class="miniBtn" onclick="deleteMarketItem('${i.id}')">⋮</button></div>`}
function marketItemCard(i){const rupture=(i.type!=='service'&&Number(i.stock||0)<=0); return `<div class="marketCard mkProductCard" data-search="${esc((i.name+' '+i.cat+' '+i.type+' '+(i.promo||'')).toLowerCase())}">${i.promo?`<div class="mkPromoBadge">${esc(i.promo)}</div>`:''}<div class="mkProductImg">${mkProductVisual(i)}</div><h3>${esc(i.name)}</h3><p>${esc(i.cat||'Sans catégorie')}</p><div class="mkStars">★ 4.8 <small>(20)</small></div><b>${money(i.price||0)} <del>${i.promo?money(Number(i.price||0)*1.15):''}</del></b><small>Stock : ${i.type==='service'?'service':Number(i.stock||0)}</small><span class="${rupture?'mkRupture':'mkOnline'}">${rupture?'RUPTURE':'EN LIGNE'}</span><div class="marketCardActions"><button onclick="fakeCustomerOrder('${i.id}')">🛒</button><button class="whatsBtn" onclick="fakeCustomerOrder('${i.id}')">☘</button><button class="btn2" onclick="editMarketItem('${i.id}')">♡</button></div></div>`}

function previewMkImage(e){const f=e.target.files&&e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{const p=document.getElementById('mkImgPreview'); if(p){p.innerHTML='<img src="'+r.result+'" style="max-width:100%;max-height:120px;border-radius:12px;object-fit:cover">';}}; r.readAsDataURL(f);}
function saveShopSettings(){const {d,company}=current(); const c=d.companies.find(x=>x.id===company.id); c.shopBanner=$('#shopBanner')?.value||c.name; c.phone=$('#shopContact')?.value||c.phone; c.shopColor=$('#shopColor')?.value||'#004a48'; c.shopSlug=slugify(c.name); save(d); alert('Boutique publique mise à jour.'); showMarketplacePage();}
function openPublicShop(){const {company}=current(); window.open(marketplaceUrl(company),'_blank')}
function filterMarketCards(){const q=($('#marketSearch')?.value||'').toLowerCase(); document.querySelectorAll('.marketCard').forEach(c=>c.style.display=c.dataset.search.includes(q)?'':'none')}
function focusMarketForm(){document.getElementById('marketFormPanel')?.scrollIntoView({behavior:'smooth',block:'start'}); setTimeout(()=>$('#mkName')?.focus(),300)}
function toggleMarketType(){const isService=$('#mkType')?.value==='service'; document.querySelectorAll('.mkStockField').forEach(x=>x.style.display=isService?'none':'block')}
function clearMarketForm(){['mkEdit','mkName','mkCat','mkPrice','mkStock','mkPromo','mkDesc'].forEach(id=>{const el=$('#'+id); if(el) el.value=id==='mkPrice'||id==='mkStock'?'0':''}); if($('#mkType')) $('#mkType').value='product'; toggleMarketType();}
function saveMarketItem(){const {d,company}=current(); d.marketItems=d.marketItems||[]; const eid=$('#mkEdit')?.value||''; const type=$('#mkType')?.value||'product'; const obj={companyId:company.id,type,name:($('#mkName')?.value||'').trim(),cat:($('#mkCat')?.value||'').trim(),price:Number($('#mkPrice')?.value||0),stock:type==='service'?0:Number($('#mkStock')?.value||0),promo:($('#mkPromo')?.value||'').trim(),desc:($('#mkDesc')?.value||'').trim(),updatedAt:new Date().toISOString()}; if(!obj.name) return alert('Nom obligatoire.'); if(eid){const it=d.marketItems.find(x=>x.id===eid&&x.companyId===company.id); if(it) Object.assign(it,obj)}else{d.marketItems.push(Object.assign({id:id('mkit'),createdAt:new Date().toISOString()},obj))} save(d); alert('Publication marketplace enregistrée.'); showMarketplacePage();}
function editMarketItem(iid){const {d,company}=current(); const i=(d.marketItems||[]).find(x=>x.id===iid&&x.companyId===company.id); if(!i) return; $('#mkEdit').value=i.id; $('#mkType').value=i.type||'product'; $('#mkName').value=i.name||''; $('#mkCat').value=i.cat||''; $('#mkPrice').value=i.price||0; $('#mkStock').value=i.stock||0; $('#mkPromo').value=i.promo||''; $('#mkDesc').value=i.desc||''; toggleMarketType(); focusMarketForm();}
function deleteMarketItem(iid){const {d,company}=current(); if(!confirm('Supprimer cette publication marketplace ?')) return; d.marketItems=(d.marketItems||[]).filter(x=>!(x.id===iid&&x.companyId===company.id)); save(d); showMarketplacePage();}
function fakeCustomerOrder(iid){const {d,company}=current(); const it=(d.marketItems||[]).find(i=>i.id===iid&&i.companyId===company.id); if(!it) return; const client=prompt('Nom du client pour la commande :','Client boutique'); if(!client) return; const qty=it.type==='service'?1:Math.max(1,Number(prompt('Quantité :','1')||1)); if(it.type!=='service' && Number(it.stock||0)<qty) return alert('Stock marketplace insuffisant.'); if(it.type!=='service') it.stock=Number(it.stock||0)-qty; d.orders=d.orders||[]; d.orders.push({id:id('cmd'),companyId:company.id,date:new Date().toISOString(),client,item:it.name,total:Number(it.price||0)*qty,qty,delivery:'Commande reçue'}); save(d); alert('Commande client enregistrée dans la Marketplace.'); showMarketplacePage();}
function updateOrderStatus(oid){const {d,company}=current(); const o=(d.orders||[]).find(x=>x.id===oid&&x.companyId===company.id); if(!o) return; const st=prompt('Statut livraison :',o.delivery||'Commande reçue'); if(st){o.delivery=st; save(d); showMarketplacePage();}}

function renderPublicShop(slug){
  const d=seed(); const c=(d.companies||[]).find(x=>slugify(x.name)===decodeURIComponent(slug)||x.shopSlug===decodeURIComponent(slug));
  if(!c){app.innerHTML=`<div class="loginPage"><div class="loginBox"><div class="loginLeft"><div class="logoG">G3</div><h1>Boutique introuvable</h1><p>Le lien public demandé n’existe pas encore.</p><button onclick="location.hash='';renderLogin()">Retour connexion</button></div></div></div>`;return;}
  if(!hasPlanFeature(c,'public_shop')){app.innerHTML=`<div class="loginPage"><div class="loginBox"><div class="loginLeft"><div class="logoG">G3</div><h1>Boutique publique non active</h1><p>Cette entreprise n’a pas encore le plan BUSINESS PLUS.</p><button onclick="location.hash='';renderLogin()">Retour connexion</button></div></div></div>`;return;}
  const items=(d.marketItems||[]).filter(i=>i.companyId===c.id);
  app.innerHTML=`<div class="publicShop"><header class="publicShopTop"><div><b>${esc(c.name)}</b><span>${esc(c.activity||'Boutique publique GLOBAL3')}</span></div><button onclick="location.hash='';renderLogin()">Espace entreprise</button></header><section class="publicHero publicHeroPro" style="--shopColor:${esc(c.shopColor||'#004a48')}"><div><p class="eyebrow">BOUTIQUE PUBLIQUE PREMIUM</p><h1>${esc(c.shopBanner||c.name)}</h1><p>Produits, services, promotions, panier et commandes clients. Contact vendeur : ${esc(c.phone||c.email||'')}</p></div><div class="publicContact"><b>Commander maintenant</b><a href="https://wa.me/${supportPhone}?text=${encodeURIComponent('Bonjour, je veux commander dans la boutique '+c.name)}" target="_blank">WhatsApp vendeur</a></div></section><main class="publicCatalog"><div class="publicFilters"><input id="publicSearch" placeholder="Rechercher dans la boutique..." oninput="document.querySelectorAll('.publicCard').forEach(x=>x.style.display=x.dataset.search.includes(this.value.toLowerCase())?'':'none')"><select onchange="document.querySelectorAll('.publicCard').forEach(x=>x.style.display=!this.value||x.dataset.type===this.value?'':'none')"><option value="">Toutes catégories</option><option value="product">Produits</option><option value="service">Services</option></select></div><div class="marketCatalog marketCatalogPro">${items.map(i=>`<div class="publicCard marketCard marketCardPro" data-type="${esc(i.type||'product')}" data-search="${esc((i.name+' '+i.cat+' '+(i.promo||'')).toLowerCase())}"><div class="marketBadge">${i.type==='service'?'SERVICE':'PRODUIT'}</div>${i.promo?`<div class="promoRibbon">${esc(i.promo)}</div>`:''}<h3>${esc(i.name)}</h3><p>${esc(i.cat||'Catégorie')}</p><b>${money(i.price||0)}</b><small>${i.type==='service'?'Service disponible':'Stock boutique : '+Number(i.stock||0)}</small><em>${esc(i.desc||'')}</em><button onclick="alert('Commande client : contactez le vendeur sur WhatsApp pour finaliser.')">Commander</button></div>`).join('')||'<p>Aucun produit ou service publié.</p>'}</div></main><footer>Développé par MEGA SERVICES SARL U — GLOBAL3 SaaS Marketplace</footer></div>`;
}
