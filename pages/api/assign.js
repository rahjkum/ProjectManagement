// pages/api/assign.js
import { getDb } from '../../lib/mongodb';
import { ENGINEERS as MOCK_ENGINEERS, PROJECTS as MOCK_PROJECTS } from '../../data/mockData';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const { projectId } = req.body;
  if (!projectId) return res.status(400).json({ ok: false, error: 'projectId required' });

  const db = await getDb();
  let engineers, project;
  if (!db) {
    engineers = MOCK_ENGINEERS;
    project = MOCK_PROJECTS.find(p => p.id === projectId);
  } else {
    engineers = await db.collection('engineers').find({}).toArray();
    project = await db.collection('projects').findOne({ id: projectId });
  }

  // simple scoring: prefer engineers with workload <= 5 and not already assigned
  const candidates = engineers
    .filter(e => !(project?.engineers || []).includes(e.id))
    .map(e => {
      const loadPenalty = e.workload || e.currentProjects?.length || 0;
      let score = 1 - Math.min(loadPenalty / 6, 1);
      return { id: e.id || e._id, name: e.name, workload: loadPenalty, score };
    })
    .sort((a,b) => b.score - a.score)
    .slice(0,3);

  res.json({ ok: true, suggestions: candidates, projectId });
}
