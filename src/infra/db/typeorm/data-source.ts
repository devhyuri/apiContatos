import "dotenv/config";
import "reflect-metadata";
import { DataSource } from "typeorm";
import { ContactORM } from "./entities/ContactORM.js";
import { PhoneNumberORM } from "./entities/PhoneNumberORM.js";

const {
  DB_HOST = "localhost",
  DB_PORT = "3306",
  DB_USER = "app",
  DB_PASS = "app",
  DB_NAME = "contactsdb",
  DB_LOGGING = "false",
  DB_SYNC = "true",
} = process.env;

export const AppDataSource = new DataSource({
  type: "mysql",
  host: DB_HOST,
  port: Number(DB_PORT),
  username: DB_USER,
  password: DB_PASS,
  database: DB_NAME,
  entities: [ContactORM, PhoneNumberORM],
  logging: DB_LOGGING === "true",
  synchronize: DB_SYNC === "true",
});

export async function initDb() {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
  return AppDataSource;
}
