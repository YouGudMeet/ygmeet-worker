const ALLOWED = "https://yougudmeet.github.io";

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json",
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }
    try {
      let text, from, to;
      if (request.method === "POST") {
        ({ text, from, to } = await request.json());
      } else {
        const p = new URL(request.url).searchParams;
        text = p.get("text"); from = p.get("from"); to = p.get("to");
      }
      if (!text || text.length > 500) {
        return new Response(JSON.stringify({ error: "bad text" }), { status: 400, headers: cors });
      }
      const r = await env.AI.run("@cf/meta/m2m100-1.2b", {
        text, source_lang: from, target_lang: to,
      });
      return new Response(JSON.stringify({ translated: r.translated_text }), { headers: cors });
    } catch (e) {
      return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: cors });
    }
  },
};
