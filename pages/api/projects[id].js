// pages/api/projects/[id].js
import { getDb } from '../../../lib/mongodb';
import { PROJECTS as MOCK_PROJECTS, PROGRESSLOGS } from '../../../data/mockData';

function findProjectById(arr, id) {
  return arr.find(p => p.id === id || String(p._id) === String(id));
}

export default async function handler(req, res) {
  const { id } = req.query;
  const db = await getDb();

  if (req.method === 'GET') {
    if (!db) {
      const proj = findProjectById(MOCK_PROJECTS, id);
      if (!proj) return res.status(404).json({ ok: false });
      return res.json({ ok: true, project: proj });
    }
    const proj = await db.collection('projects').findOne({ id });
    if (!proj) return res.status(404).json({ ok: false });
    return res.json({ ok: true, project: proj });
  }

  if (req.method === 'PATCH') {
    const payload = req.body || {};
    if (!db) {
      const idx = MOCK_PROJECTS.findIndex(p => p.id === id);
      if (idx === -1) return res.status(404).json({ ok: false });
      const orig = MOCK_PROJECTS[idx];
      const updated = { ...orig, ...payload, updatedAt: new Date() };
      MOCK_PROJECTS[idx] = updated;

      // progress log create (if progress keys present)
      ['site','lab','report'].forEach(key => {
        if (typeof payload[key] !== 'undefined' && payload[key] !== orig[key]) {
          PROGRESSLOGS.push({
            id: `L${Date.now()}`,
            projectId: id,
            engineerId: payload.engineerId || null,
            type: key,
            oldValue: orig[key],
            newValue: payload[key],
            note: payload.note || '',
            timestamp: new Date()
          });
        }
      });

      // If project is behind (simple rule), include suggestion
      const timeNow = new Date();
      // simple heuristic: if site>lab+20 -> lab lagging -> suggest extra engineer
      let suggestion = null;
      if (updated.site - updated.lab >= 30) {
        suggestion = { reason: 'Lab is lagging vs Site', recommended: ['E005'] };
      }
      return res.json({ ok: true, project: updated, suggestion });
    }

    // DB mode
    const orig = await db.collection('projects').findOne({ id });
    if (!orig) return res.status(404).json({ ok: false });
    await db.collection('projects').updateOne({ id }, { $set: payload });
    // create logs in 'progressLogs' if progress changed
    for (const key of ['site','lab','report']) {
      if (typeof payload[key] !== 'undefined' && payload[key] !== orig[key]) {
        await db.collection('progressLogs').insertOne({
          projectId: id,
          engineerId: payload.engineerId || null,
          type: key,
          oldValue: orig[key],
          newValue: payload[key],
          note: payload.note || '',
          timestamp: new Date()
        });
      }
    }
    // rudimentary suggestion logic
    const updated = await db.collection('projects').findOne({ id });
    let suggestion = null;
    if (updated.site - updated.lab >= 30) {
      suggestion = { reason: 'Lab is lagging vs Site', recommended: ['E005'] };
    }
    return res.json({ ok: true, project: updated, suggestion });
  }

  res.status(405).json({ ok: false });
}
