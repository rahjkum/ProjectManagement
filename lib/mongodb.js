// lib/mongodb.js
import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || '';
let client;
let clientPromise;

if (!uri) {
  console.warn('MONGODB_URI not set — running in mock/in-memory mode');
} else {
  client = new MongoClient(uri, { maxPoolSize: 10 });
  clientPromise = client.connect();
}

export async function getDb() {
  if (!uri) return null;
  const c = await clientPromise;
  return c.db(); // default DB from connection string
}
