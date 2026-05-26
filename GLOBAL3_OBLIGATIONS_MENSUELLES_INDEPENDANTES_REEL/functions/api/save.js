export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const companyId = body.companyId || 'global3_all';
    const payload = body.data ? body.data : body;
    const json = JSON.stringify(payload);

    await context.env.GLOBAL3_KV.put('company:' + companyId, json);

    await context.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS backups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id TEXT,
        data TEXT,
        created_at TEXT
      )
    `).run();

    await context.env.DB.prepare(`
      INSERT INTO backups (company_id, data, created_at) VALUES (?, ?, ?)
    `).bind(companyId, json, new Date().toISOString()).run();

    return new Response(JSON.stringify({ success:true, message:'Sauvegarde cloud effectuée' }), { headers:{ 'Content-Type':'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ success:false, error:e.message }), { status:500, headers:{ 'Content-Type':'application/json' } });
  }
}
