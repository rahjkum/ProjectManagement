// data/mockData.js
export const ENGINEERS = [
  { id: "E001", name: "Arjun Mehta", workload: 6, skills: ["Civil","Reporting"] },
  { id: "E002", name: "Priya Nair", workload: 5, skills: ["Lab Testing","QA"] },
  { id: "E003", name: "Rahul Verma", workload: 4, skills: ["Structural","Field"] },
  { id: "E004", name: "Sneha Rao", workload: 6, skills: ["Survey","Design"] },
  { id: "E005", name: "Vivek Shah", workload: 3, skills: ["Reporting","QA"] }
];

export const PROJECTS = [
  { id: "P001", name: "Metro Line Survey", scope: 120, engineers: ["E001"], site: 40, lab: 20, report: 0, status: "Active", due: "2025-09-20" },
  { id: "P002", name: "Bridge Testing", scope: 75, engineers: ["E002","E005"], site: 60, lab: 50, report: 30, status: "Active", due: "2025-09-15" },
  { id: "P003", name: "Road Quality Audit", scope: 200, engineers: ["E003"], site: 80, lab: 70, report: 40, status: "Active", due: "2025-10-10" },
  { id: "P004", name: "Dam Safety Report", scope: 50, engineers: ["E004"], site: 20, lab: 10, report: 0, status: "Active", due: "2025-09-30" },
  { id: "P005", name: "Pipeline Study", scope: 90, engineers: ["E001","E002"], site: 50, lab: 30, report: 10, status: "Active", due: "2025-09-25" },
  { id: "P006", name: "Tunnel Inspection", scope: 100, engineers: ["E003"], site: 0, lab: 0, report: 0, status: "Pending", due: "2025-10-20" }
];

export const PROGRESSLOGS = []; // push {id, projectId, engineerId, type, oldValue, newValue, note, timestamp}
