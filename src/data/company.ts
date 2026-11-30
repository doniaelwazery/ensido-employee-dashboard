// Company Dashboard sample data (Super Admin = whole company, Manager = their teams only).
// Matches the Figma screens (Ensido 2025-2026 › Dashboard Research › Company Dashboard, section 30707:320):
// today = Mon 23 Nov 2026, the same rounds, results, people and numbers as the frames.

export type Role = 'employee' | 'manager' | 'admin'
export type CompanyScenario = 'typical' | 'busy' | 'one' | 'none' | 'first' | 'new'

export const TODAY = new Date(2026, 10, 23)
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** Date `offset` days from today, e.g. "14 Oct 2026". */
export const dayStr = (offset: number, year = true) => {
  const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + offset)
  return `${d.getDate()} ${MON[d.getMonth()]}${year ? ` ${d.getFullYear()}` : ''}`
}
export const isoToOffset = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Math.round((new Date(y, m - 1, d).getTime() - TODAY.getTime()) / 86400000)
}
export const offsetToIso = (offset: number) => {
  const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Scope numbers for one round: the whole company, or (team) only the manager's teams. */
export type RoundScope = { forms: number; submitted: number; participants: number; evaluators: number }
export type ActiveRound = {
  id: string
  title: string
  covered: string
  /** days from today: start is in the past (negative), due < 0 means the deadline has passed */
  start: number
  due: number
  reminded?: number
  company: RoundScope
  /** missing = the manager's teams are not part of this round, so a manager doesn't see it */
  team?: RoundScope
}

const R: Record<string, ActiveRound> = {
  hiring: { id: 'hiring', title: 'Hiring Panel Feedback', covered: '1 Oct 2026 – 31 Oct 2026', start: -14, due: 1, company: { forms: 27, submitted: 21, participants: 9, evaluators: 6 }, team: { forms: 9, submitted: 6, participants: 3, evaluators: 3 } },
  q3: { id: 'q3', title: 'Q3 2026 Performance Review', covered: '1 Jul 2026 – 30 Sep 2026', start: -20, due: 3, reminded: -5, company: { forms: 1269, submitted: 812, participants: 142, evaluators: 63 }, team: { forms: 156, submitted: 96, participants: 18, evaluators: 11 } },
  sales: { id: 'sales', title: 'Sales Team Mid-Year Check-in and Development Conversations for Regional Leads', covered: '1 Jan 2026 – 30 Jun 2026', start: -9, due: 11, company: { forms: 448, submitted: 120, participants: 56, evaluators: 19 } },
  finance: { id: 'finance', title: 'Finance Team Annual Review', covered: '1 Jan 2026 – 31 Dec 2026', start: -6, due: 4, company: { forms: 42, submitted: 9, participants: 14, evaluators: 8 } },
  product: { id: 'product', title: 'Product Discovery Squad 360', covered: '1 Jul 2026 – 30 Sep 2026', start: -8, due: 7, company: { forms: 88, submitted: 51, participants: 22, evaluators: 12 } },
  probation: { id: 'probation', title: 'Regional Sales Probation Reviews', covered: '1 Sep 2026 – 31 Oct 2026', start: -5, due: 9, company: { forms: 72, submitted: 24, participants: 18, evaluators: 10 } },
  ops: { id: 'ops', title: 'Operations Quarterly Review', covered: '1 Jul 2026 – 30 Sep 2026', start: -4, due: 16, company: { forms: 512, submitted: 233, participants: 64, evaluators: 37 } },
  cs: { id: 'cs', title: 'Customer Success Pulse', covered: '1 Oct 2026 – 31 Oct 2026', start: -2, due: 24, company: { forms: 88, submitted: 24, participants: 31, evaluators: 20 } },
}

/* ---------- score bands ----------
   Same bands, ranges and colours as the evaluation round results (Round Details v2, admin/v2/ui.tsx BANDS),
   lowest first like the round results chart. The employee "My Dashboard" keeps its own categories. */
export const BANDS = [
  { key: 'unsat', label: 'Unsatisfactory', range: '0–49', from: 0, color: '#ed1d4e' },
  { key: 'dev', label: 'Developing', range: '50–69', from: 50, color: '#d97706' },
  { key: 'strong', label: 'Strong', range: '70–84', from: 70, color: '#2563eb' },
  { key: 'out', label: 'Outstanding', range: '85–100', from: 85, color: '#00b2a1' },
] as const
export type Band = (typeof BANDS)[number]
export const bandOf = (v: number): Band => [...BANDS].reverse().find((b) => v >= b.from) ?? BANDS[0]

/* ---------- completed rounds ---------- */

export type Person = { name: string; job: string; unit: string; score: number; evaluators: number }
/** cats: people per score band, in BANDS order (Unsatisfactory, Developing, Strong, Outstanding) */
export type ResultScope = { participants: number; avg: number; median: number; high: number; low: number; cats: [number, number, number, number]; units: [string, number][]; top: Person[]; low5: Person[] }
export type CompletedRound = { id: string; title: string; short: string; covered: string; published: string; company: ResultScope; team: ResultScope }

const TOP: Person[] = [
  { name: 'Laila Gamal', job: 'Product Designer', unit: 'Product', score: 97, evaluators: 7 },
  { name: 'Omar Khaled', job: 'Backend Engineer', unit: 'Engineering', score: 95.5, evaluators: 6 },
  { name: 'Hana Tarek', job: 'Account Manager', unit: 'Customer Success', score: 94.33, evaluators: 5 },
  { name: 'Abdelrahman Mohamed El-Sayed Abdelaziz', job: 'Regional Operations Lead, Northern Delta and Canal Cities', unit: 'Operations', score: 93, evaluators: 8 },
  { name: 'Nour Ibrahim', job: 'Mobile Engineer', unit: 'Engineering', score: 92, evaluators: 5 },
]
const LOW: Person[] = [
  { name: 'Ziad Rashad', job: 'Support Specialist', unit: 'Customer Success', score: 41.5, evaluators: 4 },
  { name: 'Mariam Ali', job: 'Sales Associate', unit: 'Sales', score: 46, evaluators: 5 },
  { name: 'Tamer Saad', job: 'Data Analyst', unit: 'Operations', score: 49, evaluators: 4 },
  { name: 'Youssef Nabil', job: 'Frontend Engineer', unit: 'Engineering', score: 52, evaluators: 5 },
  { name: 'Salma Adel', job: 'QC Engineer', unit: 'Engineering', score: 54, evaluators: 4 },
]
const shift = (p: Person[], d: number) => p.map((x) => ({ ...x, score: Math.round((x.score + d) * 100) / 100 }))
const UNITS: [string, number][] = [['HR', 83], ['Customer Success', 81], ['Product', 79], ['Operations', 77], ['Engineering', 74], ['Finance', 72], ['Sales', 69]]
const TEAM_UNITS: [string, number][] = [['Mobile Team', 80], ['QA Team', 78], ['Backend Team', 76]]

export const COMPLETED: CompletedRound[] = [
  {
    id: 'h1', title: 'H1 2026 Performance Review', short: 'H1 2026', covered: '1 Jan 2026 – 30 Jun 2026', published: '12 Nov 2026',
    company: { participants: 137, avg: 76.4, median: 77, high: 97, low: 41.5, cats: [2, 29, 64, 42], units: UNITS, top: TOP, low5: LOW },
    team: { participants: 18, avg: 78.2, median: 79, high: 95, low: 52, cats: [0, 4, 10, 4], units: TEAM_UNITS, top: TOP.slice(0, 3), low5: LOW.slice(0, 3) },
  },
  {
    id: 'mkt', title: 'Marketing Quarterly Review', short: 'Marketing Q3', covered: '1 Jul 2026 – 30 Sep 2026', published: '28 Oct 2026',
    company: { participants: 24, avg: 74.1, median: 75, high: 91, low: 58, cats: [0, 5, 12, 7], units: [['Marketing', 74.1]], top: [{ name: 'Rana Fathy', job: 'Content Lead', unit: 'Marketing', score: 91, evaluators: 5 }, { name: 'Karim Adel', job: 'Growth Marketer', unit: 'Marketing', score: 88, evaluators: 4 }, { name: 'Mona Saleh', job: 'Brand Designer', unit: 'Marketing', score: 86, evaluators: 4 }], low5: [] },
    team: { participants: 6, avg: 75.9, median: 76, high: 88, low: 60, cats: [0, 1, 4, 1], units: [['Mobile Team', 75.9]], top: [{ name: 'Karim Adel', job: 'Growth Marketer', unit: 'Marketing', score: 88, evaluators: 4 }], low5: [] },
  },
  {
    id: 'q1', title: 'Q1 2026 Performance Review', short: 'Q1 2026', covered: '1 Jan 2026 – 31 Mar 2026', published: '16 Apr 2026',
    company: { participants: 129, avg: 74.1, median: 75, high: 96, low: 38, cats: [4, 33, 60, 32], units: UNITS.map(([n, v]) => [n, v - 2] as [string, number]), top: shift(TOP, -1), low5: shift(LOW, -3) },
    team: { participants: 17, avg: 75.9, median: 76, high: 93, low: 45, cats: [1, 4, 9, 3], units: TEAM_UNITS.map(([n, v]) => [n, v - 2] as [string, number]), top: shift(TOP.slice(0, 3), -2), low5: shift(LOW.slice(0, 3), -2) },
  },
]

/** Competency averages per completed round (PM "Radar" view, shown here as vertical bars). Index = COMPLETED order. */
export const COMPETENCIES = ['Communication', 'Teamwork and Collaboration', 'Problem Solving', 'Ownership and Accountability', 'Customer Focus', 'Leadership', 'Technical Excellence', 'Adaptability']
const COMP_CO = [[78, 82, 74, 71, 80, 68, 76, 65], [74, 79, 72, 70, 77, 66, 73, 63], [71, 76, 70, 69, 75, 64, 70, 61], [69, 74, 68, 67, 73, 62, 68, 60]]
const COMP_TEAM_D = [3, 1, 4, 5, -2, 2, 3, 1]
export const competencyScores = (idx: number, team: boolean) => {
  const row = (i: number) => (COMP_CO[i] ?? COMP_CO[COMP_CO.length - 1]).map((v, k) => (team ? v + COMP_TEAM_D[k] : v))
  return { cur: row(idx), prev: idx + 1 < COMPLETED.length ? row(idx + 1) : null }
}

/** People per 5-point score range (25–100), built from the round's average so the bars add up to everyone evaluated. */
export const scoreBins = (r: ResultScope) => {
  const lo = 25, w = 5, n = 15, sd = 12
  const dens = Array.from({ length: n }, (_, i) => {
    const x = lo + i * w + w / 2
    return Math.exp(-(((x - r.avg) / sd) ** 2) / 2)
  })
  const sum = dens.reduce((a, b) => a + b, 0)
  const wobble = [0, 1, -1, 0, 1, 0, -1, 1, 0, -1, 1, 0, 0, -1, 0]
  const counts = dens.map((d, i) => Math.max(0, Math.round((d / sum) * r.participants) + (d / sum > 0.04 ? wobble[i] : 0)))
  const diff = r.participants - counts.reduce((a, b) => a + b, 0)
  counts[counts.indexOf(Math.max(...counts))] += diff
  const expected = dens.map((d) => (d / sum) * r.participants)
  return counts.map((c, i) => ({ from: lo + i * w, to: lo + (i + 1) * w, count: c, expected: expected[i] }))
}

/* ---------- people ---------- */

export type Joiner = { name: string; job: string; level: string; joined: number }
export type OverdueEvaluator = { id: string; name: string; unit: string; manager: string; forms: number; rounds: string[]; since: number }

const JOINERS: Joiner[] = [
  { name: 'Dina Essam', job: 'HR Specialist', level: 'Level 2', joined: -5 },
  { name: 'Amr Magdy', job: 'Backend Engineer', level: 'Senior', joined: -8 },
  { name: 'Reem Hany', job: 'Product Manager', level: 'Lead', joined: -15 },
  { name: 'Sherif Fouad', job: 'QC Engineer', level: 'Mid-level', joined: -21 },
  { name: 'Nada Elsayed', job: 'Account Manager', level: 'Level 3', joined: -27 },
]
const OVERDUE: OverdueEvaluator[] = [
  { id: 'o1', name: 'Omar Khaled', unit: 'Engineering', manager: 'Ahmed Fathy', forms: 9, rounds: ['hiring', 'q3'], since: -20 },
  { id: 'o2', name: 'Mariam Ali', unit: 'Sales', manager: 'Dalia Mansour', forms: 8, rounds: ['sales'], since: -18 },
  { id: 'o3', name: 'Karim Mostafa', unit: 'Engineering', manager: 'Ahmed Fathy', forms: 7, rounds: ['hiring', 'q3'], since: -17 },
  { id: 'o4', name: 'Hana Tarek', unit: 'Customer Success', manager: 'Sara Nabil', forms: 6, rounds: ['q3'], since: -15 },
  { id: 'o5', name: 'Tamer Saad', unit: 'Operations', manager: 'Hesham Adel', forms: 5, rounds: ['q3'], since: -13 },
  { id: 'o6', name: 'Youssef Nabil', unit: 'Engineering', manager: 'Ahmed Fathy', forms: 5, rounds: ['hiring', 'q3'], since: -12 },
]
/** Completion by department (company) / team (manager): base % per unit, nudged per round */
const DEPTS = ['Engineering', 'Product', 'Sales', 'Customer Success', 'Operations', 'HR', 'Finance']
const TEAMS = ['Mobile Team', 'Backend Team', 'QA Team']
/** % of forms submitted per department in each round (Figma "Completion by Department"); missing = not in the round */
const COMPLETION: Record<string, Record<string, number>> = {
  hiring: { Engineering: 78, Product: 100, 'Mobile Team': 67, 'Backend Team': 50, 'QA Team': 83 },
  q3: { Engineering: 51, Product: 75, Sales: 45, 'Customer Success': 71, Operations: 88, HR: 93, Finance: 70, 'Mobile Team': 66, 'Backend Team': 52, 'QA Team': 71 },
  sales: { Sales: 34, 'Customer Success': 60 },
  finance: { Finance: 21 },
  product: { Product: 61, Engineering: 55 },
  probation: { Sales: 33 },
  ops: { Operations: 46 },
  cs: { 'Customer Success': 27 },
}

/* ---------- setup ---------- */

export type SetupStep = { name: string; done: number; total: number }
const STEPS = ['Organisation structure', 'Job titles and levels', 'Employees', 'Competencies', 'Relations and work groups']
const steps = (s: [number, number][]): SetupStep[] => s.map(([done, total], i) => ({ name: STEPS[i], done, total }))

/* ---------- trends, movers, setup gaps, insights (PM "proposed sections") ---------- */

/** last 6 completed rounds, oldest first: [label, average score, participation %] */
export const TRENDS: { company: [string, number, number][]; team: [string, number, number][] } = {
  company: [['Q2 2025', 70.2, 82], ['Q3 2025', 71.6, 86], ['Q4 2025', 71.1, 84], ['Q1 2026', 72.8, 88], ['Q2 2026', 74.1, 90], ['H1 2026', 76.4, 92]],
  team: [['Q2 2025', 72.0, 85], ['Q3 2025', 73.4, 88], ['Q4 2025', 73.0, 86], ['Q1 2026', 74.6, 90], ['Q2 2026', 75.9, 93], ['H1 2026', 78.2, 95]],
}
export type Mover = { name: string; unit: string; from: number; to: number }
export const MOVERS: { label: string; company: { up: Mover[]; down: Mover[] }; team: { up: Mover[]; down: Mover[] } } = {
  label: 'Q2 → Q3 2026',
  company: {
    up: [{ name: 'Nour Ibrahim', unit: 'Engineering', from: 78, to: 90 }, { name: 'Sherif Fouad', unit: 'Engineering', from: 64, to: 74 }, { name: 'Reem Hany', unit: 'Product', from: 70, to: 79 }],
    down: [{ name: 'Ziad Rashad', unit: 'Customer Success', from: 63, to: 52 }, { name: 'Tamer Saad', unit: 'Operations', from: 66, to: 57 }, { name: 'Mariam Ali', unit: 'Sales', from: 63, to: 55 }],
  },
  team: {
    up: [{ name: 'Nour Ibrahim', unit: 'Mobile Team', from: 78, to: 90 }, { name: 'Sherif Fouad', unit: 'QA Team', from: 64, to: 74 }],
    down: [{ name: 'Youssef Nabil', unit: 'Mobile Team', from: 61, to: 52 }, { name: 'Salma Adel', unit: 'QA Team', from: 62, to: 54 }],
  },
}
export type Gap = { label: string; count: string; sev: 'critical' | 'warning' | 'info'; action: string }
const GAPS: Gap[] = [
  { label: 'Job titles missing competencies', count: '5', sev: 'critical', action: 'Fix Job Titles' },
  { label: 'Evaluator matrices incomplete', count: '6 of 24', sev: 'critical', action: 'Open Matrices' },
  { label: 'Employees without a manager', count: '7', sev: 'warning', action: 'Assign Managers' },
  { label: 'On-demand groups missing competencies', count: '3', sev: 'warning', action: 'Fix Groups' },
  { label: 'Pending invitations', count: '12', sev: 'info', action: 'Resend Invites' },
]
const TEAM_JOINERS: Joiner[] = [
  { name: 'Amr Magdy', job: 'Backend Engineer', level: 'Senior', joined: -8 },
  { name: 'Reem Hany', job: 'Product Manager', level: 'Lead', joined: -15 },
]

/* ---------- scenarios ---------- */

export type CompanyData = {
  rounds: ActiveRound[]
  completed: CompletedRound[]
  setup: SetupStep[]
  joiners: Joiner[]
  overdue: OverdueEvaluator[]
  employees: number
  employeesDelta: number
  completedCount: number
  newJoiners: number
  newJoinersDelta: number
  seats: [number, number]
  team: { members: number; delta: number; newJoiners: number; newJoinersDelta: number }
  teamJoiners: Joiner[]
  gaps: Gap[]
  /** a round that ended and waits to be consolidated (Super Admin "Needs Action" item) */
  toConsolidate?: { title: string; ended: number }
}

const MOST_SETUP = steps([[3, 3], [3, 3], [2, 2], [4, 4], [2, 4]])
const base = { completed: COMPLETED, setup: MOST_SETUP, joiners: JOINERS, overdue: OVERDUE, employees: 248, employeesDelta: 12, completedCount: 11, newJoiners: 14, newJoinersDelta: -3, seats: [248, 250] as [number, number], team: { members: 18, delta: 2, newJoiners: 2, newJoinersDelta: -1 }, teamJoiners: TEAM_JOINERS, gaps: GAPS }

export const COMPANY: Record<CompanyScenario, CompanyData> = {
  typical: { ...base, rounds: [R.hiring, R.q3, R.sales], toConsolidate: { title: 'Engineering 360 Feedback', ended: -3 } },
  busy: { ...base, rounds: [R.hiring, R.q3, R.finance, R.product, R.probation, R.sales, R.ops, R.cs], toConsolidate: { title: 'Engineering 360 Feedback', ended: -3 } },
  one: { ...base, rounds: [R.q3], overdue: OVERDUE.filter((o) => o.rounds.includes('q3')).map((o) => ({ ...o, rounds: ['q3'] })) },
  none: { ...base, rounds: [], overdue: [] },
  first: { ...base, rounds: [R.q3], completed: [], completedCount: 0, overdue: OVERDUE.filter((o) => o.rounds.includes('q3')).map((o) => ({ ...o, rounds: ['q3'] })) },
  new: { ...base, rounds: [], completed: [], setup: steps([[3, 3], [1, 3], [0, 2], [0, 4], [0, 4]]), joiners: [], teamJoiners: [], gaps: [], overdue: [], employees: 1, employeesDelta: 0, completedCount: 0, newJoiners: 1, newJoinersDelta: 0, seats: [1, 50] },
}

export const unitCompletion = (roundId: string, team: boolean) => (team ? TEAMS : DEPTS).map((n) => [n, COMPLETION[roundId]?.[n] ?? null] as [string, number | null])
export const completionUnits = (team: boolean) => (team ? TEAMS : DEPTS)

export const USERS: Record<Role, { name: string; role: string; avatar?: string }> = {
  employee: { name: 'Ahmed Samy', role: 'Employee', avatar: '/assets/avatar-ahmed.png' },
  manager: { name: 'Ahmed Fathy', role: 'Engineering Manager' },
  admin: { name: 'Rania Samir', role: 'Super Admin' },
}
