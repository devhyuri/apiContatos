import app from "./app.js";
import { initDb } from "./infra/db/typeorm/data-source.js";

const PORT = Number(process.env.PORT ?? 3000);

(async () => {
  await initDb();
  app.listen(PORT, () => console.log(`✅ Contacts API on http://localhost:${PORT}`));
})();
