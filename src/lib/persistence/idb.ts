/**
 * Capa de persistencia tipada sobre IndexedDB (con respaldo en memoria si IndexedDB no está disponible,
 * p. ej. en navegación privada restringida). Todo queda en el dispositivo del usuario.
 */
import { openDB, type IDBPDatabase } from 'idb';
import type { StateStorage } from 'zustand/middleware';

const DB_NAME = 'pharmaverse3d';
const STORE = 'kv';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase> | null = null;
const memory = new Map<string, string>();

function idbAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

function getDb(): Promise<IDBPDatabase> | null {
  if (!idbAvailable()) return null;
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      },
    }).catch((e) => {
      console.warn('IndexedDB no disponible; se usa almacenamiento en memoria.', e);
      dbPromise = null;
      throw e;
    });
  }
  return dbPromise;
}

export async function kvGet(key: string): Promise<string | null> {
  const db = getDb();
  if (!db) return memory.get(key) ?? null;
  try {
    return ((await (await db).get(STORE, key)) as string | undefined) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

export async function kvSet(key: string, value: string): Promise<void> {
  const db = getDb();
  memory.set(key, value);
  if (!db) return;
  try {
    await (await db).put(STORE, value, key);
  } catch {
    /* respaldo en memoria */
  }
}

export async function kvDel(key: string): Promise<void> {
  memory.delete(key);
  const db = getDb();
  if (!db) return;
  try {
    await (await db).delete(STORE, key);
  } catch {
    /* noop */
  }
}

export async function kvKeys(): Promise<string[]> {
  const db = getDb();
  if (!db) return [...memory.keys()];
  try {
    return ((await (await db).getAllKeys(STORE)) as IDBValidKey[]).map(String);
  } catch {
    return [...memory.keys()];
  }
}

export async function kvClear(): Promise<void> {
  memory.clear();
  const db = getDb();
  if (!db) return;
  try {
    await (await db).clear(STORE);
  } catch {
    /* noop */
  }
}

/** Adaptador para zustand/persist. */
export const idbStorage: StateStorage = {
  getItem: (name) => kvGet(name),
  setItem: (name, value) => kvSet(name, value),
  removeItem: (name) => kvDel(name),
};
