import * as SQLite from "expo-sqlite";
import { migrations } from "./migrations";

let dbInstance;

export const getDatabase = () => {
  if (dbInstance) return dbInstance;
  dbInstance = SQLite.openDatabaseSync("factory_inventory.db");
  applyMigrations();
  return dbInstance;
};

const applyMigrations = () => {
  const db = dbInstance ?? SQLite.openDatabaseSync("factory_inventory.db");
  db.withTransactionSync(() => {
    migrations.forEach((sql) => db.execSync(sql));
  });
};

export const queryAsync = async (sql, params = []) => {
  const db = getDatabase();
  return db.getAllAsync(sql, params);
};

export const runAsync = async (sql, params = []) => {
  const db = getDatabase();
  return db.runAsync(sql, params);
};

export const insertAsync = async (sql, params = []) => {
  const db = getDatabase();
  return db.runAsync(sql, params);
};
