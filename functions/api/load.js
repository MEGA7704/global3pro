
export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const companyId = url.searchParams.get("companyId") || "default_company";

    const kvData = await context.env.GLOBAL3_KV.get(
      "company:" + companyId
    );

    if (kvData) {
      return new Response(kvData, {
        headers: { "Content-Type": "application/json" }
      });
    }

    const last = await context.env.DB.prepare(`
      SELECT data
      FROM backups
      WHERE company_id = ?
      ORDER BY id DESC
      LIMIT 1
    `)
    .bind(companyId)
    .first();

    return new Response(last?.data || "{}", {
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
