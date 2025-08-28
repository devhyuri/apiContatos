// tests/integration/contacts.e2e.spec.ts
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { MySqlContainer, type StartedMySqlContainer } from "@testcontainers/mysql";
import type { DataSource } from "typeorm";

let app: any;
let mysql: StartedMySqlContainer;
let dataSource: DataSource;

beforeAll(async () => {
  // v10: use withUserPassword (não existe mais withPassword)
  mysql = await new MySqlContainer("mysql:8.0")
    .withDatabase("contactsdb")
    .withUsername("app")
    .withUserPassword("app")
    .start();

  // Set envs para o app/typeorm
  process.env.DB_HOST = mysql.getHost();
  process.env.DB_PORT = String(mysql.getPort());
  process.env.DB_USER = mysql.getUsername();
  process.env.DB_PASS = mysql.getUserPassword(); // <-- aqui!
  process.env.DB_NAME = mysql.getDatabase();
  process.env.DB_SYNC = "true";
  process.env.DB_LOGGING = "false";
  process.env.HG_WEATHER_KEY = "test-key";

  // Stub da API externa (HG Weather)
  vi.stubGlobal("fetch", vi.fn(async () => ({
    ok: true,
    json: async () => ({ results: { temp: 29, condition: "clear_day", description: "Ensolarado" } }),
  })) as any);

  // Importa o app depois de setar as envs
  const mod = await import("../../src/app");
  app = mod.default;

  // Inicializa DataSource se preciso
  const dsMod = await import("../../src/infra/db/typeorm/data-source");
  dataSource = dsMod.AppDataSource;
  if (!dataSource.isInitialized) {
    await dsMod.initDb();
  }
}, 120_000);

afterAll(async () => {
  try { if (dataSource?.isInitialized) await dataSource.destroy(); } catch {}
  if (mysql) await mysql.stop();
  vi.restoreAllMocks();
}, 120_000);

describe("Contacts API (integração)", () => {
  let createdId = "";

  it("POST /contacts cria um contato", async () => {
    const res = await request(app).post("/contacts").send({
      name: "João",
      address: "Rua Y, 456",
      city: "Vitória",
      email: "joao@example.com",
      phones: [{ number: "(27) 98888-7777", primary: true }]
    });
    expect(res.status).toBe(201);
    createdId = res.body.id;
    expect(createdId).toBeTruthy();
  });

  it("GET /contacts/:id retorna contato + climate", async () => {
    const res = await request(app).get(`/contacts/${createdId}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe("joao@example.com");
    expect(res.body.climate.status).toBe("ok");
    expect(res.body.climate.suggestion).toBeTruthy();
  });

  it("GET /contacts com filtro phone", async () => {
    const res = await request(app).get(`/contacts`).query({ phone: "98888" });
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThanOrEqual(1);
    expect(res.body.data.some((c: any) => c.id === createdId)).toBe(true);
  });

  it("DELETE /contacts/:id faz soft delete e remove da listagem", async () => {
    const res = await request(app).delete(`/contacts/${createdId}`);
    expect(res.status).toBe(204);

    const list = await request(app).get(`/contacts`);
    expect(list.status).toBe(200);
    expect(list.body.data.some((c: any) => c.id === createdId)).toBe(false);

    const getDeleted = await request(app).get(`/contacts/${createdId}`);
    expect(getDeleted.status).toBe(404);
  });
});
