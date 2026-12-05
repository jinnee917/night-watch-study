# The Night Watch �� Cloudflare Pages

1. Create a private GitHub repository and upload the contents of this folder to its root.
2. In Cloudflare, create a D1 database. In its Console, run the statement in schema.sql.
3. In Workers & Pages, create a Pages project using Git integration and connect the new repository. Choose main, leave the build command empty, and set the build output directory to public.
4. In the Pages project's production Settings, add the D1 binding STUDY_DB and an encrypted secret RESEARCH_KEY. Use a new long random value and keep it private. Redeploy to apply the bindings.
5. Open the assigned pages.dev URL. Submit one test response and check /results with the configured key. Confirm an unauthenticated request to /api/responses returns HTTP 401. Use a separate D1 database for test submissions if the production dataset must start empty.

Local SQLite data is excluded. Production submissions go into the new D1 database.

