import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { config } from './config.ts';

const pool = new pg.Pool({ connectionString: config.databaseUrl });

pool.on('error', (error: Error) => console.error('Database connection error:', error.message));

export type Row = Record<string, any>;
export type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

export const query: Query = async (text, params) => (await pool.query(text, params)).rows;

export async function transaction<T>(work: (query: Query) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(async (text, params) => (await client.query(text, params)).rows);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function migrate(): Promise<void> {
  await pool.query(await readFile(new URL('./schema.sql', import.meta.url), 'utf8'));
}

export const closeDatabase = () => pool.end();
