// pages/api/engineers.js
import { getDb } from '../../lib/mongodb';
import { ENGINEERS as MOCK_ENGINEERS } from '../../data/mockData';

export default async function handler(req, res) {
  const db = await getDb();
  if (!db) {
    // mock mode
    return res.status(200).json({ ok: true, engineers: MOCK_ENGINEERS });
  }
  const docs = await db.collection('engineers').find({}).toArray();
  res.json({ ok: true, engineers: docs });
}
