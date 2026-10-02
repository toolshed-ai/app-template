/* GET /api/hello -- the pattern every data function follows: guard first,
   then the work. Replace it with the tool's real functions (one file per
   area, e.g. quotes.js). Anything that talks to an outside system goes
   through a module in api/integrations/ -- never from the browser. */
const { app } = require("@azure/functions");
const { guard } = require("../guard");

app.http("hello", {
  methods: ["GET"], authLevel: "anonymous", route: "hello",
  handler: async (req) => {
    const g = await guard(req);
    if (g.res) return g.res;
    return { status: 200, jsonBody: { message: `Hello ${g.who.email || "there"} -- this came from the tool's own API, after checking your access.` } };
  }
});
