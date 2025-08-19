// pages/api/projects.js
import { getDb } from '../../lib/mongodb';
import { PROJECTS as MOCK_PROJECTS } from '../../data/mockData';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req, res) {
  const db = await getDb();

  if (req.method === 'GET') {
    if (!db) return res.json({ ok: true, projects: MOCK_PROJECTS });
    const projects = await db.collection('projects').find({}).toArray();
    return res.json({ ok: true, projects });
  }

  if (req.method === 'POST') {
    const { name, scope, due, priority } = req.body;
    if (!name || typeof scope === 'undefined') return res.status(400).json({ ok: false, error: 'name & scope required' });
    const newProj = {
      id: `P${Math.floor(Math.random()*100000)}`,
      name,
      scope,
      due,
      priority: priority || 'medium',
      engineers: [],
      site: 0, lab: 0, report: 0,
      status: 'Planning',
      createdAt: new Date()
    };
    if (!db) {
      MOCK_PROJECTS.push(newProj);
      return res.json({ ok: true, project: newProj });
    }
    await db.collection('projects').insertOne(newProj);
    return res.json({ ok: true, project: newProj });
  }

  res.status(405).json({ ok: false, error: 'Method not allowed' });
}
