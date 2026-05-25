import path from 'path';
import config from '../config/config';
import { Knex } from 'knex';
import pg from 'pg';

// DATE → "2026-05-25"
pg.types.setTypeParser(1082, (val: string) => val);

// TIMESTAMP → "2026-05-25 09:47:32"
pg.types.setTypeParser(1114, (val: string) => val);

// TIMESTAMPTZ → "2026-05-25 09:47:32"
pg.types.setTypeParser(1184, (val: string) => val);

const knexConfig: Record<string, Knex.Config> = {
  development: {
    client: 'pg',
    connection: {
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.database,
    },
    migrations: {
      directory: path.join(__dirname, 'migrations'),
    },
    seeds: {
      directory: path.join(__dirname, 'seeds'),
    },
    pool: {
      min: 2,
      max: 10
    }
  }
};

export default knexConfig;