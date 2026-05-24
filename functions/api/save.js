
export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const companyId = body.companyId || "default_company";

    // Sauvegarde KV rapide
    await context.env.GLOBAL3_KV.put(
      "company:" + companyId,
      JSON.stringify(body)
    );

    // Sauvegarde D1 réelle
    await context.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS backups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id TEXT,
        data TEXT,
        created_at TEXT
      )
    `).run();

    await context.env.DB.prepare(`
      INSERT INTO backups (company_id, data, created_at)
      VALUES (?, ?, ?)
    `)
    .bind(
      companyId,
      JSON.stringify(body),
      new Date().toISOString()
    )
    .run();

    return new Response(JSON.stringify({
      success: true,
      message: "Sauvegarde cloud effectuée"
    }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (e) {
    return new Response(JSON.stringify({
      success: false,
      error: e.message
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
