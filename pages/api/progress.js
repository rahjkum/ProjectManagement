// pages/api/progress.js
import { getDb } from '../../lib/mongodb';
import { PROJECTS as MOCK_PROJECTS, PROGRESSLOGS } from '../../data/mockData';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const { projectId, engineerId, type, value, note } = req.body;
  if (!projectId || !type || typeof value === 'undefined') return res.status(400).json({ ok: false, error: 'projectId, type and value required' });

  const db = await getDb();
  if (!db) {
    const projIdx = MOCK_PROJECTS.findIndex(p => p.id === projectId);
    if (projIdx === -1) return res.status(404).json({ ok: false });
    const proj = MOCK_PROJECTS[projIdx];
    const old = proj[type];
    proj[type] = Number(value);
    PROGRESSLOGS.push({
      id: `L${Date.now()}`,
      projectId,
      engineerId,
      type,
      oldValue: old,
      newValue: Number(value),
      note: note || '',
      timestamp: new Date()
    });
    // simple on-change suggestion: if behind, suggest adding engineer
    let suggestion = null;
    if (proj.site - proj.lab >= 30) suggestion = { reason: 'lab lagging', recommended: ['E005'] };
    return res.json({ ok: true, project: proj, suggestion });
  }

  // DB mode
  const proj = await db.collection('projects').findOne({ id: projectId });
  if (!proj) return res.status(404).json({ ok: false });
  const oldVal = proj[type];
  await db.collection('projects').updateOne({ id: projectId }, { $set: { [type]: Number(value) }});
  await db.collection('progressLogs').insertOne({
    projectId,
    engineerId,
    type,
    oldValue: oldVal,
    newValue: Number(value),
    note: note || '',
    timestamp: new Date()
  });

  // same simple suggestion
  const updated = await db.collection('projects').findOne({ id: projectId });
  let suggestion = null;
  if (updated.site - updated.lab >= 30) suggestion = { reason: 'lab lagging', recommended: ['E005'] };
  res.json({ ok: true, project: updated, suggestion });
}
