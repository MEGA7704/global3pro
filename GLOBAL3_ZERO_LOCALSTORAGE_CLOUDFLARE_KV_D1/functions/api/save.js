export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const companyId = body.companyId || "global3_all";
    const data = body.data || body;
    const payload = JSON.stringify(data);

    if (!context.env.GLOBAL3_KV) throw new Error("Binding KV manquant : GLOBAL3_KV");
    if (!context.env.DB) throw new Error("Binding D1 manquant : DB");

    await context.env.GLOBAL3_KV.put("company:" + companyId, payload);

    await context.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS backups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id TEXT NOT NULL,
        data TEXT NOT NULL,
        created_at TEXT NOT NULL
      )
    `).run();

    await context.env.DB.prepare(`
      INSERT INTO backups (company_id, data, created_at)
      VALUES (?, ?, ?)
    `).bind(companyId, payload, new Date().toISOString()).run();

    return new Response(JSON.stringify({ success: true, message: "Sauvegarde Cloudflare KV + D1 effectuée" }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ success: false, error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
