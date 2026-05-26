export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const companyId = url.searchParams.get('companyId') || 'global3_all';

    await context.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS backups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id TEXT,
        data TEXT,
        created_at TEXT
      )
    `).run();

    const kvData = await context.env.GLOBAL3_KV.get('company:' + companyId);
    if (kvData) {
      return new Response(kvData, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }

    const last = await context.env.DB.prepare(`
      SELECT data FROM backups WHERE company_id = ? ORDER BY id DESC LIMIT 1
    `).bind(companyId).first();

    return new Response(last?.data || '{}', { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  } catch (e) {
    return new Response(JSON.stringify({ success:false, error:e.message }), { status:500, headers:{ 'Content-Type':'application/json' } });
  }
}
