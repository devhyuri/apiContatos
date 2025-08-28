import "reflect-metadata";
import { errorHandler } from "./shared/http/errorHandler";
import express from "express";
import "dotenv/config";
import contactRoutes from "./presentation/routes/contact.routes";

import swaggerUi from "swagger-ui-express";
import fs from "fs";
import YAML from "yaml";

const app = express();
app.use(express.json());

const openapiDoc = YAML.parse(fs.readFileSync("./openapi.yaml", "utf8"));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiDoc));

app.get("/", (_req, res) => res.json({ ok: true, service: "contacts-api" }));
app.use("/contacts", contactRoutes);
app.use(errorHandler);

export default app;