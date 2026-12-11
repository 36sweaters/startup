import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';

async function mongoConfiguration() {
  if (process.env.MONGODB_URI?.trim()) {
    return {
      uri: process.env.MONGODB_URI.trim(),
      databaseName: process.env.MONGODB_DB_NAME?.trim() || 'teamview',
    };
  }

  try {
    const configPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dbConfig.json');
    const config = JSON.parse(await readFile(configPath, 'utf8'));
    let uri = config.uri || config.connectionString;
    if (!uri && config.hostname) {
      const credentials = config.userName || config.username
        ? `${encodeURIComponent(config.userName || config.username)}:${encodeURIComponent(config.password || '')}@`
        : '';
      uri = config.hostname.includes('://')
        ? config.hostname
        : `mongodb+srv://${credentials}${config.hostname}`;
    }
    if (!uri) {
      throw new Error('dbConfig.json must include uri/connectionString or hostname plus credentials.');
    }
    return {
      uri,
      databaseName: config.databaseName || config.dbName || 'teamview',
    };
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('MongoDB is not configured. Set MONGODB_URI or add service/dbConfig.json.');
    }
    throw error;
  }
}

export async function connectDatabase() {
  const { uri, databaseName } = await mongoConfiguration();
  const client = new MongoClient(uri);
  await client.connect();
  const database = client.db(databaseName);

  await Promise.all([
    database.collection('users').createIndex({ email: 1 }, { unique: true }),
    database.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
    database.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    database.collection('teams').createIndex({ ownerId: 1 }),
    database.collection('plans').createIndex({ ownerId: 1 }),
    database.collection('activities').createIndex({ ownerId: 1, createdAt: -1 }),
  ]);

  return { client, database, collections: {
    users: database.collection('users'),
    sessions: database.collection('sessions'),
    teams: database.collection('teams'),
    plans: database.collection('plans'),
    activities: database.collection('activities'),
  } };
}
