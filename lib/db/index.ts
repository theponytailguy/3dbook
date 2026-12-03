import 'server-only';

import {Pool} from 'pg';
import {drizzle} from 'drizzle-orm/node-postgres';
import * as schema from './schema';

const globalForDatabase = globalThis as typeof globalThis & {
  neonPool?: Pool;
};

export const pool =
  globalForDatabase.neonPool ??
  new Pool({connectionString: process.env.DATABASE_URL});

globalForDatabase.neonPool = pool;

export const db = drizzle(pool, {schema});
