// pages/index.js
import { useEffect, useState } from 'react';

function ProgressBar({ value }) {
  const color = value >= 75 ? 'bg-green-500' : value >= 40 ? 'bg-yellow-400' : 'bg-red-500';
  return (
    <div className="w-full bg-gray-200 rounded h-3">
      <div className={`${color} h-3 rounded`} style={{ width: `${value}%` }} />
    </div>
  );
}

function SmallCard({ children }) {
  return <div className="p-4 bg-white rounded shadow-sm">{children}</div>;
}

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [view, setView] = useState('dashboard'); // dashboard | engineer
  const [currentEngineer, setCurrentEngineer] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showAssign, setShowAssign] = useState(false);
  const [loading, setLoading] = useState(false);

  async function loadAll() {
    setLoading(true);
    const [pRes, eRes] = await Promise.all([
      fetch('/api/projects').then(r => r.json()),
      fetch('/api/engineers').then(r => r.json())
    ]);
    setProjects(pRes.projects || []);
    setEngineers(eRes.engineers || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!currentEngineer && engineers.length) setCurrentEngineer(engineers[0].id || engineers[0]._id);
  }, [engineers]);

  function openProject(p) {
    setSelectedProject(p);
    setShowAssign(false);
  }

  function closeModal() {
    setSelectedProject(null);
    setShowAssign(false);
  }

  async function saveProgress(projectId, updates) {
    // call PATCH
    const res = await fetch(`/api/projects/${projectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    const data = await res.json();
    if (data.ok) {
      await loadAll();
      setSelectedProject(data.project);
      if (data.suggestion) alert('Agent suggestion: ' + JSON.stringify(data.suggestion));
    } else {
      alert('Error saving');
    }
  }

  async function postProgress(projectId, type, value) {
    const res = await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, engineerId: currentEngineer, type, value })
    });
    const data = await res.json();
    if (data.ok) {
      await loadAll();
      setSelectedProject(data.project);
      if (data.suggestion) alert('Agent suggestion: ' + JSON.stringify(data.suggestion));
    } else alert('Error');
  }

  async function suggestAssign(projectId) {
    const res = await fetch('/api/assign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId })
    });
    const data = await res.json();
    return data.suggestions || [];
  }

  async function applyAssign(projectId, engineerId) {
    // naive apply by updating project engineers array
    const proj = projects.find(p => p.id === projectId || String(p._id) === String(projectId));
    if (!proj) return;
    const newEngineers = Array.from(new Set([...(proj.engineers || []), engineerId]));
    await saveProgress(projectId, { engineers: newEngineers });
    alert('Assigned ' + engineerId + ' to ' + projectId);
  }

  const myEngineer = engineers.find(e => (e.id || e._id) === currentEngineer);
  const myProjects = projects.filter(p => (p.engineers || []).includes(currentEngineer));

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Multi-Agent Project Tracker</h1>
          <div className="flex items-center gap-3">
            <select value={view} onChange={e => setView(e.target.value)} className="p-2 border rounded bg-white">
              <option value="dashboard">Manager Dashboard</option>
              <option value="engineer">Engineer View</option>
            </select>
            {view === 'engineer' && (
              <select value={currentEngineer || ''} onChange={e => setCurrentEngineer(e.target.value)} className="p-2 border rounded bg-white">
                {engineers.map(en => <option key={en.id || en._id} value={en.id || en._id}>{en.name}</option>)}
              </select>
            )}
          </div>
        </header>

        {view === 'dashboard' && (
          <main className="grid grid-cols-3 gap-6">
            <section className="col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Projects</h2>
                <div className="text-sm text-gray-600">Total: {projects.length}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {projects.map(p => {
                  const overall = Math.round(((p.site||0) + (p.lab||0) + (p.report||0)) / 3);
                  return (
                    <div key={p.id || p._id} className="p-4 border rounded bg-white">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{p.name}</h3>
                          <div className="text-xs text-gray-500">Scope: {p.scope} • Due: {p.due}</div>
                        </div>
                        <div className="text-sm text-gray-700">{p.status}</div>
                      </div>

                      <div className="mt-3 space-y-2">
                        <div className="text-xs text-gray-600">Site: {p.site}%</div>
                        <ProgressBar value={p.site || 0} />
                        <div className="text-xs text-gray-600">Lab: {p.lab}%</div>
                        <ProgressBar value={p.lab || 0} />
                        <div className="text-xs text-gray-600">Report: {p.report}%</div>
                        <ProgressBar value={p.report || 0} />
                        <div className="flex items-center justify-between mt-3">
                          <div className="text-sm">Overall: <span className="font-semibold">{overall}%</span></div>
                          <div>
                            <button onClick={() => { openProject(p) }} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm">View</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <aside className="space-y-4">
              <SmallCard>
                <h3 className="font-semibold mb-2">Engineers</h3>
                <div className="space-y-2">
                  {engineers.map(en => (
                    <div key={en.id || en._id} className="p-3 border rounded bg-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{en.name}</div>
                          <div className="text-xs text-gray-500">Skills: {en.skills?.join(', ')}</div>
                        </div>
                        <div className="text-sm">Load: <strong>{en.workload || 0}</strong></div>
                      </div>
                    </div>
                  ))}
                </div>
              </SmallCard>

              <SmallCard>
                <h3 className="font-semibold mb-2">Agent Insights</h3>
                <ul className="text-sm space-y-2 text-gray-700">
                  <li>⚠️ E001 (Arjun) is at max capacity (6 projects).</li>
                  <li>⚠️ P004 (Dam Safety Report) is behind on Lab progress.</li>
                  <li>✅ P003 (Road Audit) progressing well (80% site).</li>
                </ul>
              </SmallCard>
            </aside>
          </main>
        )}

        {view === 'engineer' && (
          <main>
            <h2 className="text-lg font-semibold mb-4">My Projects ({myEngineer?.name || '—'})</h2>
            <div className="grid grid-cols-2 gap-4">
              {myProjects.map(p => {
                const overall = Math.round(((p.site||0) + (p.lab||0) + (p.report||0)) / 3);
                return (
                  <div key={p.id || p._id} className="p-4 bg-white rounded shadow-sm">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-gray-500">Due: {p.due} • Status: {p.status}</div>
                      </div>
                      <button onClick={() => openProject(p)} className="px-3 py-1 bg-indigo-600 text-white rounded text-sm">Update</button>
                    </div>
                    <div className="mt-3 text-xs text-gray-600">Site {p.site}% • Lab {p.lab}% • Report {p.report}%</div>
                    <ProgressBar value={overall} />
                  </div>
                );
              })}
            </div>
          </main>
        )}

        {/* Modal */}
        {selectedProject && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-white rounded shadow-lg p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold">{selectedProject.name}</h3>
                  <div className="text-sm text-gray-500">Scope: {selectedProject.scope} • Due: {selectedProject.due}</div>
                </div>
                <button onClick={closeModal} className="text-gray-500">✕</button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-600">Site Progress (%)</label>
                  <input defaultValue={selectedProject.site} id="siteVal" type="number" min="0" max="100" className="w-full p-2 border rounded mt-1" />
                </div>
                <div>
                  <label className="text-sm text-gray-600">Lab Progress (%)</label>
                  <input defaultValue={selectedProject.lab} id="labVal" type="number" min="0" max="100" className="w-full p-2 border rounded mt-1" />
                </div>
                <div>
                  <label className="text-sm text-gray-600">Report Progress (%)</label>
                  <input defaultValue={selectedProject.report} id="reportVal" type="number" min="0" max="100" className="w-full p-2 border rounded mt-1" />
                </div>

                <div>
                  <label className="text-sm text-gray-600">Assigned Engineers</label>
                  <div className="mt-1 space-y-1">
                    {(selectedProject.engineers || []).map(eid => {
                      const en = engineers.find(x => (x.id || x._id) === eid);
                      return <div key={eid} className="text-sm text-gray-800">• {en ? en.name : eid}</div>;
                    })}
                  </div>
                  <button onClick={async () => {
                    setShowAssign(true);
                  }} className="mt-3 px-3 py-1 bg-green-600 text-white rounded text-sm">Suggest Add Engineer</button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button onClick={closeModal} className="px-3 py-2 border rounded">Cancel</button>
                <button onClick={async () => {
                  const site = Number(document.getElementById('siteVal').value);
                  const lab = Number(document.getElementById('labVal').value);
                  const report = Number(document.getElementById('reportVal').value);
                  // preferred: use progress endpoint so agent returns suggestions
                  const res = await fetch('/api/progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ projectId: selectedProject.id, engineerId: currentEngineer, type: 'site', value: site })
                  });
                  // update lab and report too
                  await fetch('/api/progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ projectId: selectedProject.id, engineerId: currentEngineer, type: 'lab', value: lab })
                  });
                  await fetch('/api/progress', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ projectId: selectedProject.id, engineerId: currentEngineer, type: 'report', value: report })
                  });
                  await loadAll();
                  setSelectedProject(prev => ({ ...prev, site, lab, report }));
                }} className="px-4 py-2 bg-indigo-600 text-white rounded">Save</button>
              </div>

              {/* Assignment suggestions */}
              {showAssign && (
                <div className="mt-6 border-t pt-4">
                  <h4 className="font-semibold">Agent Suggestions</h4>
                  <p className="text-sm text-gray-600">Suggested engineers to add (based on low workload):</p>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {/* fetch suggestions */}
                    <AssignSuggestions projectId={selectedProject.id} onAssign={applyAssign} />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );

  async function applyAssign(projectId, engineerId) {
    // call projects PATCH to update engineers array
    const proj = projects.find(p => p.id === projectId || String(p._id) === String(projectId));
    if (!proj) return;
    const newEngineers = Array.from(new Set([...(proj.engineers || []), engineerId]));
    await fetch(`/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // This is a simple trick: create a temporary new project when using POST.
      // For demonstration, we PATCH via the dedicated route instead.
      body: JSON.stringify({})
    }).catch(()=>{});
    // Better approach: call PATCH endpoint
    await fetch(`/api/projects/${projectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ engineers: newEngineers })
    });
    await loadAll();
    setShowAssign(false);
    alert('Assigned ' + engineerId);
  }
}

function AssignSuggestions({ projectId, onAssign }) {
  const [suggests, setSuggests] = useState([]);
  useEffect(() => {
    let mounted = true;
    fetch('/api/assign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId })
    }).then(r => r.json()).then(d => { if (mounted) setSuggests(d.suggestions || []); });
    return () => { mounted = false; };
  }, [projectId]);

  if (!suggests || suggests.length === 0) return <div className="text-sm text-gray-500 col-span-2">No suggestions</div>;
  return suggests.map(s => (
    <div key={s.id} className="p-3 border rounded bg-gray-50">
      <div className="font-medium">{s.name}</div>
      <div className="text-xs text-gray-500">Workload: {s.workload}</div>
      <div className="mt-2 flex gap-2">
        <button onClick={() => onAssign(projectId, s.id)} className="px-2 py-1 bg-indigo-600 text-white rounded text-sm">Add</button>
      </div>
    </div>
  ));
}
