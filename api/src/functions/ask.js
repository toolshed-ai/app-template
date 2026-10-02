/* POST /api/ask { prompt } -> { text } -- AI through the marketplace, which
   holds the key, checks the person may use this tool, and records usage
   against it. For search-by-meaning: mk.ai("embed", { input: [...] }, who)
   -> { vectors }. A tool without AI: new-tool.ps1 deletes this file. */
const { app } = require("@azure/functions");
const mk = require("../marketplace");
const { guard } = require("../guard");

app.http("ask", {
  methods: ["POST"], authLevel: "anonymous", route: "ask",
  handler: async (req, context) => {
    const g = await guard(req);
    if (g.res) return g.res;
    const b = await req.json().catch(() => null);
    const prompt = b && typeof b.prompt === "string" ? b.prompt.trim() : "";
    if (!prompt) return { status: 400, jsonBody: { error: "type a question first" } };
    try {
      const r = await mk.ai("chat", {
        system: `You are a helpful assistant inside a company tool. Be brief and plain. Today is ${new Date().toDateString()}.`,
        messages: [{ role: "user", content: prompt.slice(0, 8000) }],
        max_tokens: 600
      }, g.who);
      if (r.status !== 200) return { status: r.status, jsonBody: { error: r.body.error || "the marketplace refused" } };
      return { status: 200, jsonBody: { text: r.body.text, model: r.body.model, sources: r.body.sources || [] } };
    } catch (e) {
      context.log(`ask: ${e.message}`);
      return { status: 502, jsonBody: { error: "could not reach the marketplace's AI" } };
    }
  }
});
