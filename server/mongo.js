import { MongoClient } from 'mongodb';

let databasePromise;

export function getDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error('MONGODB_URI is not configured.');

  if (!databasePromise) {
    databasePromise = (async () => {
      const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
      await client.connect();
      const database = client.db(process.env.MONGODB_DB?.trim() || 'medsnap_study');
      await Promise.all([
        database.collection('users').createIndex({ email: 1 }, { unique: true }),
        database.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
        database.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      ]);
      return database;
    })();
    databasePromise.catch(() => {
      databasePromise = undefined;
    });
  }

  return databasePromise;
}
