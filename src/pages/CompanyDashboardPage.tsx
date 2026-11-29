import { createPortal } from 'react-dom'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { bandOf, COMPANY, dayStr, MOVERS, TRENDS, isoToOffset, offsetToIso, USERS, type CompanyScenario, type OverdueEvaluator, type Role } from '../data/company'
import { CountUp } from './dashboard/Hero'
import { Dot, Icon, Ring, Skel } from './dashboard/shared'
import { Dialog, Toast } from './company/Dialog'
import { ResultsCard } from './company/ResultsCard'
import { dueText, RoundsCard, type RoundVM } from './company/RoundsCard'
import { AttentionCard, CompletionCard, JoinersCard, OverdueCard, SetupCard, type AttentionItem } from './company/SideCards'
import { AiInsightsCard, AvgByUnitCard, GapsCard, MoversCard, TrendsCard, type Insight } from './company/InsightCards'

// Company Dashboard for Super Admins (whole company) and Managers (their teams only).
// Finalized from the PM draft (Claude canvas "Ensido Dashboards › Company Dashboard"), in the My Dashboard style.

const SCENARIOS: [CompanyScenario, string][] = [['typical', 'Typical'], ['busy', 'Heavy Use'], ['one', 'One Round'], ['none', 'No Active Rounds'], ['first', 'First Round'], ['new', 'New Company']]

export function CompanyDashboardPage({ role, rolePicker }: { role: Exclude<Role, 'employee'>; rolePicker: ReactNode }) {
  const [scenario, setScenarioRaw] = useState<CompanyScenario>(() => {
    const q = new URLSearchParams(location.search).get('scenario') as CompanyScenario | null
    return q && SCENARIOS.some(([s]) => s === q) ? q : 'typical'
  })
  // A manager only exists once the company is set up, so "New Company" is a Super Admin case.
  const sc: CompanyScenario = role === 'manager' && scenario === 'new' ? 'typical' : scenario
  const [loading, setLoading] = useState(true)
  const [fail, setFail] = useState<Fail>('none')
  const [banner, setBanner] = useState<BannerKind>(sc === 'new' ? 'trial' : 'none')
  const [welcome, setWelcome] = useState(sc === 'new')
  const [noAccess, setNoAccess] = useState(() => new URLSearchParams(location.search).get('access') === 'none')
  const timer = useRef<number | undefined>(undefined)
  const load = useCallback((ms: number) => {
    window.clearTimeout(timer.current)
    setLoading(true)
    timer.current = window.setTimeout(() => setLoading(false), ms)
  }, [])
  useEffect(() => {
    load(900)
    return () => window.clearTimeout(timer.current)
  }, [load, role])
  const setScenario = (s: CompanyScenario) => {
    setScenarioRaw(s)
    setBanner(s === 'new' ? 'trial' : 'none')
    setWelcome(s === 'new')
    load(700)
  }
  // Figma has the main screens and one "Proposed New Sections" screen. ?layout=proposed opens the latter.
  const [lean, setLeanRaw] = useState(() => new URLSearchParams(location.search).get('layout') === 'proposed')
  const setLean = (v: boolean) => {
    setLeanRaw(v)
    const u = new URL(location.href)
    if (v) u.searchParams.set('layout', 'proposed')
    else u.searchParams.delete('layout')
    history.replaceState(null, '', u)
  }

  return (
    <div className="flex flex-col gap-6">
      <CompanyControls role={role} rolePicker={rolePicker} scenario={sc} setScenario={setScenario} loading={loading} reload={() => load(1200)} fail={fail} setFail={setFail} banner={banner} setBanner={setBanner} onWelcome={() => setWelcome(true)} noAccess={noAccess} setNoAccess={setNoAccess} lean={lean} setLean={setLean} />
      {noAccess ? (
        <NoAccess />
      ) : (
        <Board key={`${sc}-${role}-${lean}-${fail}`} scenario={sc} role={role} loading={loading} fail={fail} banner={role === 'admin' ? banner : 'none'} onBannerClose={() => setBanner('none')} lean={lean} />
      )}
      {welcome && role === 'admin' && !loading && !noAccess && <WelcomeModal onClose={() => setWelcome(false)} />}
    </div>
  )
}

type Modal = { type: 'remind' | 'edit' | 'end' | 'cancel'; r: RoundVM } | null
/** Which sections fail to load (PM "Error States": overview = key numbers, rounds, results, people = Recently Joined) */
type Fail = 'none' | 'overview' | 'rounds' | 'results' | 'people' | 'all'
const FAILS: [Fail, string][] = [['none', 'None'], ['overview', 'Key numbers'], ['rounds', 'Active rounds'], ['results', 'Results'], ['people', 'Recently joined'], ['all', 'All']]
/** Account status banners (PM, Super Admin / owner only) */
type BannerKind = 'none' | 'trial' | 'pendingCancel' | 'canceled' | 'trialExpired' | 'suspended'
const BANNERS: Record<Exclude<BannerKind, 'none'>, { tone: 'info' | 'warning' | 'danger'; kicker: string; title: string; text: string; count: string; countLabel: string; action: string; menu: string }> = {
  trial: { tone: 'info', kicker: 'Free trial', title: 'Your free plan expires in 9 days', text: 'Subscribe now and start managing your workspace seamlessly.', count: '9', countLabel: 'days left', action: 'Subscribe Now', menu: 'Free trial' },
  pendingCancel: { tone: 'warning', kicker: 'Cancellation scheduled', title: 'Your subscription plan is scheduled to be cancelled on 6 Dec 2026', text: 'Your subscription will be cancelled in 13 days. Undo now to keep it active.', count: '13', countLabel: 'days left', action: 'Undo Cancellation', menu: 'Cancellation scheduled' },
  canceled: { tone: 'danger', kicker: 'Access restricted', title: 'Your subscription expired on 20 Nov 2026', text: 'Renew your subscription within 22 days (before 15 Dec 2026) to regain full access.', count: '22', countLabel: 'days to deletion', action: 'Renew Subscription', menu: 'Subscription expired' },
  trialExpired: { tone: 'danger', kicker: 'Access restricted', title: 'Your free trial expired on 20 Nov 2026', text: 'Your team can\u2019t sign in. Subscribe now to restore access. We keep your data until 15 Dec 2026, then it is deleted permanently.', count: '22', countLabel: 'days to deletion', action: 'Subscribe Now', menu: 'Trial expired' },
  suspended: { tone: 'danger', kicker: 'Account suspended', title: 'Access to the portal is temporarily restricted.', text: 'You\u2019ve added 6 more employees than your plan allows. Add extra seats or delete the additional employees to regain access.', count: '6', countLabel: 'over the limit', action: 'Add Extra Seats', menu: 'Suspended' },
}

function Board({ scenario, role, loading, fail, banner, onBannerClose, lean }: { scenario: CompanyScenario; role: Exclude<Role, 'employee'>; loading: boolean; fail: Fail; banner: BannerKind; onBannerClose: () => void; lean: boolean }) {
  const d = COMPANY[scenario]
  const owner = banner !== 'none'
  const seats: [number, number] = owner && scenario !== 'new' ? [46, 50] : d.seats
  const admin = role === 'admin'
  const team = role === 'manager'
  const user = USERS[role]

  /* local changes made through the dashboard actions */
  const [ended, setEnded] = useState<Record<string, boolean>>({})
  const [deadlines, setDeadlines] = useState<Record<string, number>>({})
  const [reminded, setReminded] = useState<Record<string, number>>({})
  const [evReminded, setEvReminded] = useState<Record<string, boolean>>({})
  const [setupHidden, setSetupHidden] = useState(false)
  const [fixed, setFixed] = useState({ kpi: false, res: false, rounds: false, people: false })
  const [modal, setModal] = useState<Modal>(null)
  const [date, setDate] = useState('')
  const [toast, setToastRaw] = useState<string | null>(null)
  const tt = useRef<number | undefined>(undefined)
  const showToast = (t: string) => {
    window.clearTimeout(tt.current)
    setToastRaw(t)
    tt.current = window.setTimeout(() => setToastRaw(null), 3800)
  }
  useEffect(() => () => window.clearTimeout(tt.current), [])
  const closeModal = useCallback(() => setModal(null), [])

  const rounds: RoundVM[] = useMemo(
    () =>
      d.rounds
        .filter((r) => !ended[r.id] && (!team || r.team))
        .map((r) => {
          const s = team ? r.team! : r.company
          const due = deadlines[r.id] ?? r.due
          const rem = reminded[r.id] ?? r.reminded
          return {
            id: r.id, title: r.title, covered: r.covered, started: dayStr(r.start), deadline: dayStr(due), due,
            forms: s.forms, submitted: s.submitted, pending: s.forms - s.submitted, pct: Math.round((s.submitted / s.forms) * 100),
            participants: s.participants, evaluators: s.evaluators, reminded: rem == null ? null : rem === 0 ? 'today' : dayStr(rem),
          }
        })
        // overdue and nearest deadline first; rounds with every form in go after the ones still collecting
        .sort((a, b) => Number(a.pending === 0) - Number(b.pending === 0) || a.due - b.due),
    [d.rounds, ended, deadlines, reminded, team],
  )

  const failed = (k: Exclude<Fail, 'none' | 'all'>) => fail === k || fail === 'all'
  const kpiErr = failed('overview') && !fixed.kpi
  const resErr = failed('results') && !fixed.res
  const roundsErr = failed('rounds') && !fixed.rounds
  const peopleErr = failed('people') && !fixed.people
  const latest = d.completed[0]
  const ls = latest ? (team ? latest.team : latest.company) : null
  const ps = d.completed[1] ? (team ? d.completed[1].team : d.completed[1].company) : null
  const setupDone = d.setup.filter((s) => s.done >= s.total).length
  const setupOpen = admin && setupDone < d.setup.length
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const fmt = (n: number) => n.toLocaleString('en-US')

  /* ---------- Needs Your Attention: rules ---------- */
  const items: AttentionItem[] = []
  for (const r of rounds) {
    if (r.pending > 0 && r.due < 0)
      items.push(admin
        ? { id: `od-${r.id}`, sev: 'critical', title: `${r.title} passed its deadline`, detail: `It is still open with ${r.pct}% of forms submitted.`, meta: dueText(r.due), action: 'End Round', primary: true, onAction: () => setModal({ type: 'end', r }) }
        : { id: `od-${r.id}`, sev: 'critical', title: `${r.title} passed its deadline`, detail: `Your teams still have ${r.pending} forms pending.`, meta: dueText(r.due), action: 'Remind Evaluators', primary: true, onAction: () => setModal({ type: 'remind', r }) })
    else if (r.pending > 0 && r.due <= 3 && r.pct < 80)
      items.push({ id: `soon-${r.id}`, sev: 'critical', title: r.due === 0 ? `${r.title} closes today` : `${r.title} closes in ${r.due} day${r.due === 1 ? '' : 's'}`, detail: `Only ${r.pct}% of forms are submitted.`, meta: r.due === 0 ? 'Due today' : `${r.due} day${r.due === 1 ? '' : 's'} left`, action: 'Remind Evaluators', primary: true, onAction: () => setModal({ type: 'remind', r }) })
    else if (r.pending === 0 && admin)
      items.push({ id: `done-${r.id}`, sev: 'info', title: `${r.title} is ready to close`, detail: 'Every form is submitted. End the round to publish results.', meta: 'Ready to close', action: 'End Round', onAction: () => setModal({ type: 'end', r }) })
  }
  const lowN = ls ? ls.low5.length : 0
  if (ls && !resErr && lowN > 0)
    items.push({ id: 'low', sev: 'warning', title: `${lowN} ${lowN === 1 ? 'employee needs' : 'employees need'} attention`, detail: `They scored below 50% in ${latest.title}.`, meta: 'Results ready', action: `Review ${lowN} ${lowN === 1 ? 'Employee' : 'Employees'}`, onAction: () => jump('co-results') })
  // the account owner (account banner cases) also sees the seat limit here (Figma "Owner — …" frames)
  if (admin && owner && seats[0] / seats[1] >= 0.9)
    items.push({ id: 'seats', sev: 'warning', title: 'Seats almost full', detail: `You are using ${fmt(seats[0])} of ${fmt(seats[1])} seats on your plan.`, meta: 'Seat limit', action: 'Manage seats', onAction: () => {} })
  // only when the Finish Setting Up card is hidden — otherwise the card itself is the reminder
  if (setupOpen && setupHidden)
    items.push({ id: 'setup', sev: 'info', title: 'Finish setting up your company', detail: 'A complete setup keeps rounds running smoothly.', meta: `${setupDone} of ${d.setup.length} done`, action: 'Continue Setup', onAction: () => { setSetupHidden(false); window.setTimeout(() => jump('co-setup'), 50) } })
  const rank = { critical: 0, warning: 1, info: 2 }
  items.sort((a, b) => rank[a.sev] - rank[b.sev])

/* ---------- hero ---------- */
  const formsTotal = rounds.reduce((s, r) => s + r.forms, 0)
  const subTotal = rounds.reduce((s, r) => s + r.submitted, 0)
  const pctAll = formsTotal ? Math.round((subTotal / formsTotal) * 100) : 0
  const overdueN = rounds.filter((r) => r.due < 0 && r.pending > 0).length
  const nextOpen = rounds.find((r) => r.due >= 0 && r.pending > 0)
  const summary =
    scenario === 'new'
      ? 'Nothing needs your attention yet. Finish setting up, then start your first evaluation round.'
      : `You have ${items.length} item${items.length === 1 ? '' : 's'} that need${items.length === 1 ? 's' : ''} your attention and ${rounds.length} active evaluation round${rounds.length === 1 ? '' : 's'}.`
  const critN = items.filter((i) => i.sev === 'critical').length
  const tiles: Tile[] = [
    { label: 'Needs your attention', value: items.length, suffix: '', hint: loading || items.length ? 'Most urgent first' : 'All clear', dot: critN ? 'var(--color-danger)' : items.some((i) => i.sev === 'warning') ? 'var(--color-warning)' : items.length ? 'var(--color-primary-light)' : 'var(--color-success)', target: 'co-attention' },
    { label: 'Active rounds', value: rounds.length, suffix: '', hint: overdueN ? `${overdueN} overdue · Open in Evaluation Rounds` : 'Open in Evaluation Rounds', dot: !rounds.length ? 'var(--color-light-text)' : overdueN || (nextOpen && nextOpen.due <= 3) ? 'var(--color-danger)' : 'var(--color-primary-light)', target: 'co-rounds' },
    { label: 'Forms submitted', value: pctAll, suffix: rounds.length ? '%' : '', hint: roundsErr ? 'Could not load' : rounds.length ? `${fmt(subTotal)} of ${fmt(formsTotal)} in active rounds · ${fmt(formsTotal - subTotal)} pending` : scenario === 'new' ? 'Appears when a round starts' : '0 of 0 in active rounds', dot: !rounds.length ? 'var(--color-light-text)' : pctAll >= 80 ? 'var(--color-success)' : pctAll > 50 ? 'var(--color-warning)' : 'var(--color-danger)', target: 'co-rounds', empty: !rounds.length || roundsErr },
  ]

  /* ---------- key numbers ---------- */
  const kpis: Kpi[] = team
    ? [
        { label: 'Team members', value: fmt(d.team.members), note: 'vs last month', delta: d.team.delta },
        { label: 'Total completed rounds', value: fmt(d.completedCount), note: 'all time', delta: 1 },
        { label: 'New joiners, 30 days', value: fmt(d.team.newJoiners), note: 'vs previous 30 days', delta: d.team.newJoinersDelta },
      ]
    : [
        { label: 'Total employees', value: fmt(d.employees), note: scenario === 'new' ? 'You are the first one here' : 'vs last month', delta: d.employeesDelta || undefined },
        { label: 'Total completed rounds', value: fmt(d.completedCount), note: d.completedCount ? 'all time' : 'None yet', delta: d.completedCount ? 1 : undefined },
        { label: 'New joiners, 30 days', value: fmt(d.newJoiners), note: scenario === 'new' ? 'Including you' : 'vs previous 30 days', delta: d.newJoinersDelta || undefined },
        { label: 'Seats used', value: `${fmt(seats[0])} / ${fmt(seats[1])}`, note: seats[0] / seats[1] >= 0.9 ? 'Close to your plan limit' : 'On your current plan', warn: seats[0] / seats[1] >= 0.9 },
      ]

  /* ---------- actions ---------- */
  const remindEv = (p: OverdueEvaluator) => {
    setEvReminded((m) => ({ ...m, [p.id]: true }))
    showToast(`Reminder sent to ${p.name}.`)
  }
  const remindAll = (ps: OverdueEvaluator[]) => {
    setEvReminded((m) => ({ ...m, ...Object.fromEntries(ps.map((p) => [p.id, true])) }))
    showToast(`Reminder sent to ${ps.length} evaluators.`)
  }
  const actions = {
    remind: (r: RoundVM) => setModal({ type: 'remind', r }),
    edit: (r: RoundVM) => {
      setDate('')
      setModal({ type: 'edit', r })
    },
    end: (r: RoundVM) => setModal({ type: 'end', r }),
    cancel: (r: RoundVM) => setModal({ type: 'cancel', r }),
  }
  /* ---------- ensidoMate insights (generated in production; sample sentences here) ---------- */
  const insights: Insight[] = []
  if (scenario !== 'new' && latest) {
    if (team) {
      if (rounds.some((r) => r.id === 'hiring')) insights.push({ tone: 'critical', text: 'Backend Team has submitted the fewest forms in Hiring Panel Feedback, and it closes tomorrow.', link: 'See overdue evaluators', target: 'co-evaluators' })
      insights.push({ tone: 'good', text: `Mobile Team has the highest average of your teams (80%) in ${latest.title}.`, link: 'Open competency radar', target: 'co-results' })
      insights.push({ tone: 'warning', text: 'Youssef Nabil and Salma Adel both declined in two rounds in a row.', link: 'Review biggest movers', target: 'co-movers' })
    } else {
      if (rounds.some((r) => r.id === 'q3')) insights.push({ tone: 'critical', text: 'Engineering is 12 points behind the company in Q3 2026 Performance Review. 3 evaluators hold 21 of its pending forms.', link: 'See overdue evaluators', target: 'co-evaluators' })
      insights.push({ tone: 'good', text: 'Customer Focus rose 3 points since Q2 and is now the strongest competency in Customer Success.', link: 'Open competency radar', target: 'co-results' })
      insights.push({ tone: 'warning', text: '3 employees declined in two rounds in a row, and all three report to the same manager.', link: 'Review biggest movers', target: 'co-movers' })
    }
  }

  const dateOff = date ? isoToOffset(date) : NaN
  const dateOk = Number.isFinite(dateOff) && dateOff >= 1

  return (
    <>
      {loading && <span role="status" className="sr-only">Loading the company dashboard</span>}

      {banner !== 'none' && !loading && <AccountBanner kind={banner} onClose={banner === 'trial' || banner === 'pendingCancel' ? onBannerClose : undefined} />}

      <CompanyHero
        team={team}
        title={team ? 'Your Teams' : 'Trianglz'}
        subtitle={team ? `${fmt(d.team.members)} employees` : ''}
        admin={admin}
        summary={summary}
        urgent={items.some((i) => i.sev === 'critical')}
        tiles={tiles}
        kpis={kpis}
        kpiErr={kpiErr}
        resErr={resErr}
        onRetryKpi={() => setFixed((f) => ({ ...f, kpi: true }))}
        loading={loading}
        jump={jump}
        latest={ls && !resErr ? { avg: ls.avg, short: latest.short, delta: ps ? ls.avg - ps.avg : null, prevShort: d.completed[1]?.short } : null}
      />

      {/* Figma layouts (Dashboard Research › Company Dashboard): the main screens, or "Proposed New Sections"
          (AI insights under the hero, plus overdue evaluators, completion, department averages, setup gaps and movers). */}
      {lean && !loading && insights.length > 0 && <AiInsightsCard insights={insights} source={`Generated from ${latest.short} results${rounds.length ? ' and active rounds' : ''}${team ? ' · your teams only' : ''}`} jump={jump} />}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.79fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <RoundsCard rounds={rounds} loading={loading} admin={admin} team={team} actions={actions} error={roundsErr} onRetry={() => setFixed((f) => ({ ...f, rounds: true }))} />
          {lean && !loading && !roundsErr && rounds.length > 0 && <OverdueCard people={team ? d.overdue.filter((o) => o.manager === 'Ahmed Fathy') : d.overdue} rounds={rounds} team={team} reminded={evReminded} onRemind={remindEv} onRemindAll={remindAll} />}
          {lean && !loading && !roundsErr && rounds.length > 0 && <CompletionCard rounds={rounds} team={team} />}
          <ResultsCard rounds={d.completed} team={team} loading={loading} error={resErr} onRetry={() => setFixed((f) => ({ ...f, res: true }))} />
          {lean && !loading && !resErr && ls && <AvgByUnitCard units={ls.units} avg={ls.avg} round={latest.title} team={team} />}
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <AttentionCard items={items} loading={loading} />
          {admin && !loading && setupOpen && !setupHidden && <SetupCard steps={d.setup} canHide={scenario !== 'new'} onHide={() => setSetupHidden(true)} />}
          {admin && !loading && setupOpen && setupHidden && (
            <button type="button" onClick={() => setSetupHidden(false)} className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-primary-light bg-row-hover px-5 py-3.5 text-sm leading-5 font-medium text-primary hover:bg-primary-lighter">
              Continue Setup ({setupDone} of {d.setup.length}) <Icon name="arrow" size={14} />
            </button>
          )}
          {lean && admin && !loading && scenario !== 'new' && <GapsCard gaps={d.gaps} />}
          <JoinersCard joiners={team ? d.teamJoiners : d.joiners} loading={loading} admin={admin} you={user} error={peopleErr} onRetry={() => setFixed((f) => ({ ...f, people: true }))} />
          <TrendsCard rows={loading || d.completed.length < 2 ? [] : team ? TRENDS.team : TRENDS.company} team={team} />
          {lean && !loading && d.completed.length >= 2 && <MoversCard up={(team ? MOVERS.team : MOVERS.company).up} down={(team ? MOVERS.team : MOVERS.company).down} label={MOVERS.label} />}
        </div>
      </div>

      {/* ---------- dialogs ---------- */}
      {modal?.type === 'remind' && (
        <Dialog title="Remind Evaluators?" confirm="Send Reminder" onClose={closeModal} onConfirm={() => { setReminded((m) => ({ ...m, [modal.r.id]: 0 })); setModal(null); showToast(`Reminder sent to ${modal.r.evaluators} evaluators.`) }}>
          We will send a reminder to {modal.r.evaluators} evaluators{team ? ' in your teams' : ''} with pending forms in {modal.r.title}.
        </Dialog>
      )}
      {modal?.type === 'edit' && (
        <Dialog form title="Edit Deadline" confirm="Save Deadline" disabled={!dateOk} onClose={closeModal} onConfirm={() => { setDeadlines((m) => ({ ...m, [modal.r.id]: dateOff })); setModal(null); showToast(`Deadline updated to ${dayStr(dateOff)}.`) }}>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm leading-5 text-heading">New deadline</span>
            <input type="date" value={date} min={offsetToIso(1)} onChange={(e) => setDate(e.target.value)} aria-invalid={!!date && !dateOk} placeholder="Pick a date after today" className="h-10 rounded-lg border border-border px-3 text-sm text-heading focus:border-primary focus:shadow-focus-ring focus:outline-none" />
            {!!date && !dateOk && <span className="text-xs leading-4 text-danger-dark">Pick a date after today.</span>}
          </label>
        </Dialog>
      )}
      {modal?.type === 'end' && (
        <Dialog title={`End Round “${modal.r.title}”`} confirm="End Round" onClose={closeModal} onConfirm={() => { setEnded((m) => ({ ...m, [modal.r.id]: true })); setModal(null); showToast(`${modal.r.title} has ended. Results are being calculated.`) }}>
          Are you sure you want to end this round now? This will immediately close the round and no further submissions will be accepted.
        </Dialog>
      )}
      {modal?.type === 'cancel' && (
        <Dialog title={`Cancel Round “${modal.r.title}”`} cancel="Keep Round" confirm="Cancel Round" onClose={closeModal} onConfirm={() => { setEnded((m) => ({ ...m, [modal.r.id]: true })); setModal(null); showToast(`${modal.r.title} was cancelled.`) }}>
          Are you sure you want to cancel this round? This action cannot be undone.
        </Dialog>
      )}
      <Toast text={toast} />
    </>
  )
}

/* ---------- hero ----------
   Deliberately different from My Dashboard's navy, personal hero: a light lavender "company header" with the
   organization's logo and name, a status line, and the numbers first, so users always know which view they are in. */

type Tile = { label: string; value: number; suffix: string; hint: string; dot: string; target: string; empty?: boolean }
type Kpi = { label: string; value: string; note: string; delta?: number; warn?: boolean }
function CompanyHero({ team, admin, title, subtitle, summary, urgent, tiles, kpis, kpiErr, resErr, onRetryKpi, loading, jump, latest }: { team: boolean; admin: boolean; title: string; subtitle: string; summary: string; urgent: boolean; tiles: Tile[]; kpis: Kpi[]; kpiErr: boolean; resErr: boolean; onRetryKpi: () => void; loading: boolean; jump: (id: string) => void; latest: { avg: number; short: string; delta: number | null; prevShort?: string } | null }) {
  const cat = latest ? bandOf(latest.avg) : null
  const tile = 'rise group relative flex cursor-pointer flex-col gap-1.5 rounded-xl border border-grey-200 bg-card px-4 py-3.5 text-left shadow-card transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary-light hover:shadow-focus-card'
  return (
    <section aria-labelledby="co-hero-title" className="relative overflow-hidden rounded-2xl border border-primary-light bg-card" style={{ backgroundImage: 'linear-gradient(120deg, var(--color-row-hover) 0%, var(--color-primary-lighter) 55%, var(--color-row-hover) 100%)' }}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(var(--color-primary-light)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:linear-gradient(to_left,#000,transparent_55%)]" />
      <svg aria-hidden="true" width="420" height="420" viewBox="0 0 420 420" fill="none" className="pointer-events-none absolute -top-45 -right-30">
        <circle cx="210" cy="210" r="200" stroke="var(--color-primary-light)" strokeWidth="2" opacity="0.5" />
        <circle cx="210" cy="210" r="150" stroke="var(--color-primary-light)" strokeWidth="2" opacity="0.4" />
        <circle cx="210" cy="210" r="100" stroke="var(--color-primary-light)" strokeWidth="2" opacity="0.3" />
      </svg>

      <div className="relative flex flex-col gap-6 px-6 pt-6 pb-6 sm:px-8 sm:pt-7">
        <div className="flex flex-wrap items-center gap-4">
          <span className="rise flex size-14 shrink-0 items-center justify-center rounded-xl bg-secondary shadow-primary">
            {team ? <Icon name="people" size={26} color="var(--color-white)" sw={1.8} /> : <img src="/assets/org-icon.svg" alt="" width={26} height={25} />}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="rise flex flex-wrap items-center gap-2 text-xs leading-4 text-light-text">
              Monday, 23 November 2026
              {subtitle && <span className="rounded-full border border-grey-200 bg-card px-2 py-0.5 text-2xs leading-3.5 font-medium text-body-text">{subtitle}</span>}
            </p>
            <h2 id="co-hero-title" className="rise text-display leading-9 font-bold text-heading" style={{ animationDelay: '60ms' }}>{title}</h2>
          </div>
          <div className="rise flex flex-wrap items-center gap-3" style={{ animationDelay: '100ms' }}>
            <button type="button" onClick={() => jump('co-rounds')} className="flex h-10.5 cursor-pointer items-center gap-3 rounded-lg border border-primary bg-card px-4.5 text-sm font-medium text-primary transition-colors hover:bg-row-hover">
              <Icon name="eye" size={20} /> View All Rounds
            </button>
            {admin && (
              <button type="button" className="flex h-10.5 cursor-pointer items-center gap-2 rounded-lg bg-primary px-4.5 text-sm font-medium text-white shadow-primary transition-colors hover:bg-primary-dark">
                <Icon name="plus" size={18} color="var(--color-white)" /> Start Evaluation Round
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <span className="flex w-fit items-center gap-3 rounded-lg border border-grey-200 bg-card/80 px-4 py-2.5 text-sm leading-5 text-light-text"><span className="size-2 rounded-full bg-grey-200" />Loading your company summary… <Icon name="arrow" size={14} color="var(--color-primary-light)" /></span>
        ) : (
          <button type="button" onClick={() => jump('co-attention')} className="rise group flex w-fit max-w-full cursor-pointer items-center gap-3 rounded-lg border border-grey-200 bg-card/80 px-4 py-2.5 text-left text-sm leading-5 text-heading backdrop-blur-sm transition-colors hover:border-primary-light" style={{ animationDelay: '140ms' }}>
            <span className="relative flex size-2 shrink-0">
              {urgent && <span className="absolute inset-0 animate-ping rounded-full bg-danger" />}
              <span className={`relative size-2 rounded-full ${urgent ? 'bg-danger' : 'bg-success'}`} />
            </span>
            <span className="min-w-0">{summary}</span>
            <Icon name="arrow" size={14} color="var(--color-primary)" className="transition-transform group-hover:translate-x-0.5" />
          </button>
        )}

        <div className={`grid grid-cols-1 gap-3 ${tiles.length === 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2 xl:grid-cols-4'}`}>
          {tiles.map((t, i) => (
            <button key={t.label} type="button" onClick={() => jump(t.target)} className={tile} style={{ animationDelay: `${200 + i * 70}ms` }}>
              <span className="flex items-center gap-2 text-xs leading-4 font-medium text-light-text">
                <Dot color={loading ? 'var(--color-grey-200)' : t.dot} />
                {t.label}
              </span>
              <span className="text-3xl leading-9 font-bold text-heading">{loading || t.empty ? '—' : <><CountUp value={t.value} />{t.suffix}</>}</span>
              <span className="w-full truncate text-xs leading-4 text-light-text" title={t.hint}>{loading ? (t.target === 'co-rounds' && t.label === 'Forms submitted' ? 'Loading' : t.hint) : t.hint}</span>
            </button>
          ))}
          <button type="button" onClick={() => jump('co-results')} className={tile} style={{ animationDelay: '480ms' }}>
            <span className="flex items-center gap-2 text-xs leading-4 font-medium text-light-text">
              <Dot color={loading || !cat ? 'var(--color-grey-200)' : cat.color} />
              {latest ? 'Average score · last round' : 'Average score'}
            </span>
            {loading ? (
              <span className="text-3xl leading-9 font-bold text-heading">—</span>
            ) : latest && cat ? (
              <span className="flex items-center gap-3">
                <span className="text-3xl leading-9 font-bold text-heading">{latest.avg}%</span>
                <Ring value={latest.avg} size={34} stroke={4.5} color={cat.color} track="var(--color-grey-150)" />
              </span>
            ) : (
              <span className="text-3xl leading-9 font-bold text-heading">—</span>
            )}
            <span className="text-xs leading-4 text-light-text">
              {loading ? 'Loading' : resErr ? 'Could not load' : latest && cat ? (
                <>
                  {cat.label}
                  {latest.delta != null && <> · {latest.delta >= 0 ? '+' : ''}{latest.delta.toFixed(1)} pts vs previous round</>}
                </>
              ) : 'After your first round'}
            </span>
          </button>
        </div>
      </div>

      {/* key numbers band (left out of the proposed layout) */}
      {kpis.length > 0 && <div aria-label={team ? 'Your teams in numbers' : 'Key numbers'} role="group" className="relative border-t border-primary-light/60 bg-card/70 px-6 py-4 backdrop-blur-sm sm:px-8">
        {kpiErr && !loading ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-sm leading-5 text-body-text">
            <Icon name="alert" size={18} color="var(--color-danger)" />
            <span className="flex-1"><b className="font-semibold text-heading">Could Not Load Key Numbers.</b> Something went wrong. Please try again.</span>
            <button type="button" onClick={onRetryKpi} className="h-9 cursor-pointer rounded-lg border border-primary bg-white px-4 text-sm font-medium text-primary hover:bg-body-bg">Try Again</button>
          </div>
        ) : (
          <div className={`grid grid-cols-2 gap-x-6 gap-y-3 ${kpis.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
            {kpis.map((k) => (
              <div key={k.label} className="flex flex-col gap-0.5">
                <span className="text-2xs leading-3.5 font-medium tracking-wide text-light-text uppercase">{k.label}</span>
                {loading ? (
                  <Skel className="my-0.5 h-5 w-14" />
                ) : (
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-lg leading-6.5 font-semibold text-heading">{k.value}</span>
                    {k.delta != null && (
                      <span className="inline-flex items-center gap-0.5 text-xs leading-4 font-medium" style={{ color: k.delta >= 0 ? 'var(--color-success-dark)' : 'var(--color-danger-dark)' }}>
                        <Icon name="up" size={11} sw={2.6} className={k.delta >= 0 ? '' : 'rotate-180'} />
                        {k.delta >= 0 ? '+' : '−'}{Math.abs(k.delta)}
                      </span>
                    )}
                    <span className={`text-2xs leading-3.5 ${k.warn ? 'text-danger-dark' : 'text-light-text'}`}>{k.note}</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>}
    </section>
  )
}

/* ---------- prototype controls ---------- */

function CompanyControls({ role, rolePicker, scenario, setScenario, loading, reload, fail, setFail, banner, setBanner, onWelcome, noAccess, setNoAccess, lean, setLean }: { role: Exclude<Role, 'employee'>; rolePicker: ReactNode; scenario: CompanyScenario; setScenario: (s: CompanyScenario) => void; loading: boolean; reload: () => void; fail: Fail; setFail: (v: Fail) => void; banner: BannerKind; setBanner: (v: BannerKind) => void; onWelcome: () => void; noAccess: boolean; setNoAccess: (v: boolean) => void; lean: boolean; setLean: (v: boolean) => void }) {
  const [open, setOpen] = useState(false)
  const opts = SCENARIOS.filter(([s]) => role === 'admin' || s !== 'new')
  return (
    createPortal(
    <div role="region" aria-label="Prototype controls" className="fixed right-4 bottom-4 z-40 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2">
      {open && (
        <div className="menu-in flex w-92 max-w-full flex-col items-start gap-3 rounded-lg bg-secondary p-4 text-sm leading-5 text-white shadow-tooltip">
          <span className="font-medium">Layout</span>
          <div role="group" aria-label="Layout" className="flex flex-wrap gap-1 rounded-lg bg-white/10 p-1">
            {([[false, 'Main'], [true, 'Proposed New Sections']] as const).map(([v, l]) => (
              <button key={l} type="button" aria-pressed={lean === v} onClick={() => setLean(v)} className={`h-8 cursor-pointer rounded-md px-3 text-sm font-medium transition-colors ${lean === v ? 'bg-primary text-white' : 'text-primary-light hover:text-white'}`}>{l}</button>
            ))}
          </div>
          {rolePicker}
          <span className="font-medium">Data scenario</span>
          <div role="group" aria-label="Data scenario" className="flex flex-wrap gap-1 rounded-lg bg-white/10 p-1">
            {opts.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={scenario === id} onClick={() => setScenario(id)} className={`h-8 cursor-pointer rounded-md px-3 text-sm font-medium transition-colors ${scenario === id ? 'bg-primary text-white' : 'text-primary-light hover:text-white'}`}>{label}</button>
            ))}
          </div>
          <button type="button" onClick={reload} className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-primary-light px-4 font-medium hover:bg-white/10">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></svg>
            Reload Dashboard
          </button>
          <label className="flex w-full items-center justify-between gap-3">
            <span className="font-medium">Sections that fail to load</span>
            <select value={fail} onChange={(e) => setFail(e.target.value as Fail)} className="h-8 cursor-pointer rounded-md bg-white/10 px-2 text-sm text-white [&>option]:text-heading">
              {FAILS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          {role === 'admin' && (
            <label className="flex w-full items-center justify-between gap-3">
              <span className="font-medium">Account banner</span>
              <select value={banner} onChange={(e) => setBanner(e.target.value as BannerKind)} className="h-8 cursor-pointer rounded-md bg-white/10 px-2 text-sm text-white [&>option]:text-heading">
                <option value="none">None</option>
                {(Object.keys(BANNERS) as Exclude<BannerKind, 'none'>[]).map((k) => <option key={k} value={k}>{BANNERS[k].menu}</option>)}
              </select>
            </label>
          )}
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={noAccess} onChange={(e) => setNoAccess(e.target.checked)} className="size-4 accent-primary" /> No permission to view the Company Dashboard
          </label>
          {role === 'admin' && (
            <button type="button" onClick={onWelcome} className="flex h-8 cursor-pointer items-center rounded-md border border-primary-light px-3 text-sm font-medium hover:bg-white/10">Show Welcome Modal</button>
          )}
          <span role="status" className="text-xs leading-4 text-primary-light">{loading ? 'Loading data…' : 'Try Remind, the ⋯ menu (Edit, End, Cancel), the results round picker and chart toggle.'}</span>
        </div>
      )}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-secondary px-4 text-sm font-medium text-white shadow-tooltip hover:bg-primary-dark">
        <span className="rounded bg-primary-dark px-2 py-0.5 text-xs leading-4">Prototype</span>
        {open ? 'Hide' : 'Scenarios'}
      </button>
    </div>,
    document.body,
    )
  )
}


/* ---------- account status banner (PM: trial, cancellation scheduled, expired, trial expired, suspended) ---------- */
function AccountBanner({ kind, onClose }: { kind: Exclude<BannerKind, 'none'>; onClose?: () => void }) {
  const b = BANNERS[kind]
  const t = {
    info: { bg: 'var(--color-info-bg)', stroke: 'var(--color-info-stroke)', fg: 'var(--color-info-dark)', solid: 'var(--color-info)' },
    warning: { bg: 'var(--color-warning-bg)', stroke: 'var(--color-warning-stroke)', fg: 'var(--color-warning-fg)', solid: 'var(--color-warning)' },
    danger: { bg: 'var(--color-danger-bg)', stroke: 'var(--color-danger-stroke)', fg: 'var(--color-danger-dark)', solid: 'var(--color-danger)' },
  }[b.tone]
  return (
    <section role={b.tone === 'danger' ? 'alert' : 'region'} aria-label="Account status" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border px-5 py-4" style={{ background: t.bg, borderColor: t.stroke }}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg" style={{ background: t.solid }}>
        <Icon name={b.tone === 'info' ? 'info' : 'alert'} size={20} color="var(--color-white)" />
      </span>
      <div className="flex min-w-0 flex-1 basis-80 flex-col gap-0.5">
        <span className="text-2xs leading-3.5 font-semibold tracking-wide uppercase" style={{ color: t.fg }}>{b.kicker}</span>
        <p className="text-sm leading-5 font-semibold text-heading">{b.title}</p>
        <p className="text-xs-plus leading-4.5 text-body-text">{b.text}</p>
      </div>
      <span className="flex flex-col items-center rounded-lg border bg-card px-3.5 py-1.5" style={{ borderColor: t.stroke }}>
        <span className="text-lg leading-6 font-bold" style={{ color: t.fg }}>{b.count}</span>
        <span className="text-3xs leading-3 whitespace-nowrap text-light-text">{b.countLabel}</span>
      </span>
      <button type="button" className={`h-10 cursor-pointer rounded-lg px-4 text-sm font-semibold text-white transition-colors ${b.tone === 'danger' ? 'bg-danger hover:brightness-90' : 'bg-primary hover:bg-primary-dark'}`}>{b.action}</button>
      {onClose && <button type="button" aria-label="Dismiss" onClick={onClose} className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-light-text hover:bg-white/60"><Icon name="close" /></button>}
    </section>
  )
}

/* ---------- first login on a free trial (PM welcome modal) ---------- */
function WelcomeModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-secondary/50" />
      <div role="dialog" aria-modal="true" aria-labelledby="welcome-title" className="menu-in relative flex w-120 max-w-full flex-col items-center gap-4 overflow-hidden rounded-xl bg-card px-8 pt-10 pb-7 text-center shadow-tooltip">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary-lighter to-transparent" />
        <img src="/assets/logo-mark.svg" alt="" width={44} height={48} className="relative" />
        <h2 id="welcome-title" className="relative text-xl leading-7 font-bold text-heading">Welcome to Ensido!</h2>
        <p className="relative max-w-95 text-sm leading-5 text-body-text">You’re on a free trial with full access. Subscribe now to keep full access once your trial ends.</p>
        <div className="relative mt-2 flex w-full flex-col gap-2.5 sm:flex-row-reverse">
          <button type="button" onClick={onClose} className="h-11 flex-1 cursor-pointer rounded-lg bg-primary px-4 text-sm font-semibold text-white shadow-primary-lg hover:bg-primary-dark">Subscribe Now</button>
          <button type="button" autoFocus onClick={onClose} className="h-11 flex-1 cursor-pointer rounded-lg border border-border bg-white px-4 text-sm font-medium text-body-text hover:bg-grey-light">Maybe Later</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* ---------- no "View Company Dashboard" permission ---------- */
function NoAccess() {
  const toMy = () => {
    const u = new URL(location.href)
    u.searchParams.set('view', 'my')
    u.searchParams.delete('access')
    location.href = u.toString()
  }
  return (
    <section className="flex flex-col items-center gap-3 rounded-xl border border-grey-200 bg-card px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full border border-primary-light bg-row-hover"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg></span>
      <h2 className="text-lg leading-6.5 font-semibold text-heading">You don’t have access to the Company Dashboard</h2>
      <p className="max-w-110 text-sm leading-5 text-light-text">The Company Dashboard needs the “View Company Dashboard” permission. Ask your Super Admin if you need it.</p>
      <button type="button" onClick={toMy} className="mt-2 h-10 cursor-pointer rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark">Go to My Dashboard</button>
    </section>
  )
}
