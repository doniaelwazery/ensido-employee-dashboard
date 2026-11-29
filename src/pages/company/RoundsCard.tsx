import { useEffect, useRef, useState } from 'react'
import { Bar, Chip, Empty, Icon, Ring, Skel, TextLink, progressColor } from '../dashboard/shared'

/** One active round as the dashboard shows it (already scoped to the company or the manager's teams). */
export type RoundVM = {
  id: string
  title: string
  covered: string
  started: string
  deadline: string
  due: number
  forms: number
  submitted: number
  pending: number
  pct: number
  participants: number
  evaluators: number
  reminded: string | null
}
export type RoundActions = { remind: (r: RoundVM) => void; edit: (r: RoundVM) => void; end: (r: RoundVM) => void; cancel: (r: RoundVM) => void }

export const dueText = (d: number) => (d < 0 ? `Overdue by ${-d} day${d === -1 ? '' : 's'}` : d === 0 ? 'Due today' : d <= 3 ? `Due in ${d} day${d === 1 ? '' : 's'}` : `${d} days left`)
export const dueTone = (r: RoundVM) =>
  r.pending === 0
    ? { bg: 'var(--color-success-bg)', stroke: 'var(--color-success-stroke)', fg: 'var(--color-success-dark)' }
    : r.due <= 3
      ? { bg: 'var(--color-danger-bg)', stroke: 'var(--color-danger-stroke)', fg: 'var(--color-danger-dark)' }
      : r.due <= 10
        ? { bg: 'var(--color-info-bg)', stroke: 'var(--color-info-stroke)', fg: 'var(--color-info-dark)' }
        : { bg: 'var(--color-grey-150)', stroke: 'var(--color-grey-200)', fg: 'var(--color-body-text)' }
const fmt = (n: number) => n.toLocaleString('en-US')

// Figma "Active Evaluation Rounds" (Dashboard Research › Company Dashboard, Super Admin 30680:293): the same panel as
// My Dashboard's "Evaluation Forms to Fill" (lavender header, red spotlight, plain rows) with what an admin acts on:
// % submitted, pending forms and participants instead of a countdown, and Remind Evaluators as the main action.
export function RoundsCard({ rounds, loading, admin, team, actions, error, onRetry }: { rounds: RoundVM[]; loading: boolean; admin: boolean; team: boolean; actions: RoundActions; error?: boolean; onRetry?: () => void }) {
  const spot = rounds[0]
  const rest = rounds.slice(1)
  const [all, setAll] = useState(false)
  const shown = all ? rest : rest.slice(0, 3)
  const formsTotal = rounds.reduce((s, r) => s + r.forms, 0)
  const subTotal = rounds.reduce((s, r) => s + r.submitted, 0)
  const pctAll = formsTotal ? (subTotal / formsTotal) * 100 : 0
  const sub = team ? 'Rounds that include your teams, most urgent first.' : 'Every running round in the company, most urgent first.'

  return (
    <section id="co-rounds" aria-labelledby="co-rounds-title" aria-busy={loading} className="flex min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-panel border border-primary-light bg-card shadow-focus-card">
      <div className="flex flex-col gap-3 border-b border-primary-lighter bg-row-hover px-6 py-4.5">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary shadow-primary"><Icon name="clip" size={22} color="var(--color-white)" /></span>
          <span className="flex min-w-0 flex-col">
            <span className="flex flex-wrap items-center gap-2">
              <h3 id="co-rounds-title" className="text-lg leading-6.5 font-bold text-heading">Active Evaluation Rounds</h3>
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs leading-4 font-medium text-white">{loading ? 0 : rounds.length} running</span>
            </span>
            <span className="text-xs-plus leading-4.5 text-light-text">{sub}</span>
          </span>
        </div>
        {!loading && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {!error && rounds.length > 0 && (
              <span className="flex items-center gap-2.5">
                <Ring value={pctAll} size={40} stroke={4.4} color={progressColor(pctAll)} track="var(--color-grey-150)" label={`${Math.round(pctAll)}% of forms submitted`} />
                <span className="flex flex-col">
                  <span className="text-sm leading-4.5 font-bold text-heading">{fmt(subTotal)} / {fmt(formsTotal)}</span>
                  <span className="text-2xs leading-3.5 text-light-text">forms submitted</span>
                </span>
              </span>
            )}
            <TextLink>{rounds.length > 3 ? `View All ${rounds.length} Rounds` : 'View All Rounds'}</TextLink>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 px-6 pt-4 pb-6">
        {loading ? (
          [0, 1, 2].map((i) => <Skel key={i} className={`${i ? 'h-21' : 'h-44'} rounded-lg`} />)
        ) : error ? (
          <div role="alert" className="flex flex-col items-center gap-2 rounded-lg bg-danger-bg px-4 py-8 text-center">
            <span className="flex size-10 items-center justify-center rounded-full border border-danger-stroke bg-white"><Icon name="alert" size={18} color="var(--color-danger)" /></span>
            <p className="text-sm leading-5 font-semibold text-heading">Could Not Load Active Rounds</p>
            <p className="text-xs-plus leading-4.5 text-light-text">Something went wrong. Please try again.</p>
            <button type="button" onClick={onRetry} className="mt-1 h-8 cursor-pointer rounded-lg border border-grey-200 bg-white px-3.5 text-xs-plus font-medium text-heading hover:border-primary-light">Try Again</button>
          </div>
        ) : !spot ? (
          <Empty icon="clip" title="No Active Rounds" text={admin ? 'Start a round to collect evaluations from your teams. Its progress will show here.' : 'No running round includes your teams right now. When one opens, its progress shows here.'}>
            {admin && (
              <button type="button" className="mt-2 flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-dark">
                <Icon name="plus" /> Start Evaluation Round
              </button>
            )}
          </Empty>
        ) : (
          <>
            <Spotlight r={spot} admin={admin} actions={actions} />
            {rest.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <p className="text-sm leading-5 font-semibold text-light-text">Other active rounds</p>
                <div className="flex flex-col divide-y divide-grey-200 overflow-hidden rounded-xl border border-grey-200 bg-white">
                  {shown.map((r) => <Row key={r.id} r={r} admin={admin} team={team} actions={actions} />)}
                </div>
              </div>
            )}
            {rest.length > 3 && (
              <TextLink onClick={() => setAll(!all)}>{all ? 'Show Less' : `Show ${rest.length - 3} More Round${rest.length - 3 === 1 ? '' : 's'}`}</TextLink>
            )}
          </>
        )}
      </div>
    </section>
  )
}

/** Figma: bars of rounds due within 3 days are red, the rest primary, all submitted green */
const urgencyColor = (r: RoundVM) => (r.pending === 0 ? 'var(--color-success)' : r.due <= 3 ? 'var(--color-danger)' : 'var(--color-primary)')
const days = (d: number) => `${d} day${d === 1 ? '' : 's'}`

function Spotlight({ r, admin, actions }: { r: RoundVM; admin: boolean; actions: RoundActions }) {
  const done = r.pending === 0
  const overdue = r.due < 0
  const urgent = !done && r.due <= 3
  const st = done
    ? { bg: 'var(--color-success-bg)', border: 'var(--color-success-stroke)', fg: 'var(--color-success-dark)', accent: 'var(--color-success)' }
    : urgent
      ? { bg: 'var(--color-danger-bg)', border: 'var(--color-danger-stroke)', fg: 'var(--color-danger-dark)', accent: 'var(--color-danger)' }
      : { bg: 'var(--color-row-hover)', border: 'var(--color-primary-light)', fg: 'var(--color-primary-dark)', accent: 'var(--color-primary)' }
  const chip = done ? 'All forms submitted' : overdue ? `Most urgent · ${dueText(r.due)}` : r.due === 0 ? 'Most urgent · Due today' : `Most urgent · ${days(r.due)} left`
  const btn = 'flex h-11 cursor-pointer items-center justify-center gap-2.5 rounded-tile text-sm font-semibold transition-colors'
  return (
    <div className="relative flex flex-col gap-5 overflow-hidden rounded-xl border p-5" style={{ background: st.bg, borderColor: st.border }}>
      <svg aria-hidden="true" width="220" height="220" viewBox="0 0 220 220" fill="none" className="pointer-events-none absolute -top-22.5 -right-17.5 opacity-50">
        <circle cx="110" cy="110" r="100" stroke={st.border} strokeWidth="2" />
        <circle cx="110" cy="110" r="70" stroke={st.border} strokeWidth="2" />
      </svg>
      <div className="relative flex flex-wrap items-center gap-5">
        <div className="flex min-w-60 flex-1 flex-col gap-2">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border bg-white px-2.5 py-0.5 text-xs leading-4 font-semibold" style={{ borderColor: st.border, color: st.fg }}>
            <span className="relative flex size-1.5">
              {urgent && <span className="absolute inset-0 animate-ping rounded-full" style={{ background: st.accent }} />}
              <span className="relative size-1.5 rounded-full" style={{ background: st.accent }} />
            </span>
            {chip}
          </span>
          <span className="text-lg leading-6.5 font-bold text-heading">{r.title}</span>
          <span className="text-xs-plus leading-4.5 text-body-text">Deadline {r.deadline}</span>
          <Bar pct={r.pct} color={urgencyColor(r)} track="var(--color-card)" label={`${r.title} forms submitted`} />
          <span className="text-xs leading-4 text-light-text">{done ? 'Ready to close' : r.reminded ? `Last reminded ${r.reminded}` : 'No reminders sent yet'}</span>
        </div>
        {/* the numbers an admin acts on, in grey so the red card doesn't read as an error */}
        <dl className="flex gap-2">
          {[
            [`${r.pct}%`, 'submitted'],
            [fmt(r.pending), 'pending forms'],
            [fmt(r.participants), 'participants'],
          ].map(([v, l]) => (
            <div key={l} className="flex min-w-17 flex-col-reverse items-center rounded-tile border bg-white px-3 py-2 shadow-sm" style={{ borderColor: st.border }}>
              <dt className="text-3xs leading-3 whitespace-nowrap text-light-text">{l}</dt>
              <dd className="text-display-sm leading-7 font-bold text-body-text tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {overdue && !done && (
        <p className="relative flex items-start gap-2 rounded-lg border border-danger-stroke bg-white px-3 py-2.5 text-xs-plus leading-4.5 text-danger-dark">
          <Icon name="alert" size={16} color="var(--color-danger)" className="mt-px" />
          {admin
            ? 'The deadline has passed and the round is still open. Evaluators can keep submitting until you edit the deadline or end the round.'
            : 'The deadline has passed and the round is still open. Your admin decides when it ends.'}
        </p>
      )}

      <div className="relative flex flex-wrap items-center gap-3">
        {done ? (
          admin && <button type="button" onClick={() => actions.end(r)} className={`${btn} min-w-60 flex-1 bg-primary text-white shadow-primary-lg hover:bg-primary-dark`}>End Round</button>
        ) : (
          <button type="button" onClick={() => actions.remind(r)} aria-label={`Remind evaluators of ${r.title}, ${r.pending} forms pending`} className={`group ${btn} min-w-60 flex-1 bg-primary text-white shadow-primary-lg hover:bg-primary-dark`}>
            <Icon name="bell" color="var(--color-white)" />
            Remind Evaluators
            <span className="min-w-5.5 rounded-full bg-white px-1.75 text-xs leading-5.5 font-bold text-primary">{fmt(r.pending)}</span>
            <Icon name="arrow" className="transition-transform group-hover:translate-x-0.5" />
          </button>
        )}
        <button type="button" className={`${btn} border border-grey-200 bg-white px-4 font-medium text-heading hover:border-primary-light`}>View Details</button>
        {admin && <RoundMenu r={r} actions={actions} big />}
      </div>
    </div>
  )
}

/** "Other active rounds" row (user design 2026-11-29): chevron · name + deadline · days chip · pending + % over the bar ·
    Remind · ⋯. The chevron expands the round's details in place. */
function Row({ r, admin, team, actions }: { r: RoundVM; admin: boolean; team: boolean; actions: RoundActions }) {
  const [open, setOpen] = useState(false)
  const done = r.pending === 0
  const id = `round-${r.id}-details`
  return (
    <div className={`transition-colors ${open ? 'bg-row-hover' : 'hover:bg-grey-light'}`}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 md:flex-nowrap">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-w-0 flex-[1.6_1_0%] basis-48 cursor-pointer items-center gap-3 text-left md:basis-0">
          <Icon name="chev" size={18} color="var(--color-body-text)" className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-90' : ''}`} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-base leading-6 font-semibold text-heading" title={r.title}>{r.title}</span>
            <span className="text-sm leading-5 whitespace-nowrap text-light-text">Deadline {r.deadline}</span>
          </span>
        </button>
        <span className="shrink-0"><Chip tone={dueTone(r)}>{done ? 'All submitted' : r.due < 0 ? dueText(r.due) : `${days(r.due)} left`}</Chip></span>
        <div className="flex min-w-28 max-w-62.5 flex-1 flex-col gap-1.5">
          <span className="flex items-baseline justify-between gap-3 text-sm leading-5">
            <span className="whitespace-nowrap text-body-text">{done ? 'All forms in' : `${fmt(r.pending)} pending`}</span>
            <span className="font-semibold text-heading">{r.pct}%</span>
          </span>
          <Bar pct={r.pct} color={urgencyColor(r)} label={`${r.title} forms submitted`} />
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {done ? (
            admin && <button type="button" onClick={() => actions.end(r)} className="flex h-10 cursor-pointer items-center rounded-lg border border-primary-light bg-white px-4 text-sm font-medium whitespace-nowrap text-primary transition-colors hover:bg-row-hover">End Round</button>
          ) : (
            <button type="button" onClick={() => actions.remind(r)} className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-primary-light bg-white px-4 text-sm font-medium whitespace-nowrap text-primary transition-colors hover:bg-row-hover">
              <Icon name="bell" size={18} /> Remind
            </button>
          )}
          {admin && <RoundMenu r={r} actions={actions} big />}
        </div>
      </div>
      {open && (
        <div id={id} className="menu-in flex flex-col gap-3 px-4 pb-4 pl-12">
          <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              ['Forms submitted', `${fmt(r.submitted)} of ${fmt(r.forms)}`],
              ['Pending forms', fmt(r.pending)],
              ['Participants', fmt(r.participants)],
              [team ? 'Your evaluators waiting' : 'Evaluators waiting', fmt(r.evaluators)],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse gap-0.5 rounded-lg border border-grey-200 bg-white px-3 py-2">
                <dd className="text-base leading-6 font-semibold text-body-text">{v}</dd>
                <dt className="text-2xs leading-3.5 text-light-text">{k}</dt>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs-plus leading-4.5 text-light-text">
            <span>Covered period {r.covered} · Started {r.started} · {done ? 'Ready to close' : r.reminded ? `Last reminded ${r.reminded}` : 'No reminders sent yet'}</span>
            <TextLink arrow>View Details</TextLink>
          </div>
        </div>
      )}
    </div>
  )
}

function RoundMenu({ r, actions, big }: { r: RoundVM; actions: RoundActions; big?: boolean }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', off)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', off)
      document.removeEventListener('keydown', key)
    }
  }, [open])
  const item = 'flex w-full cursor-pointer items-center px-3 py-2 text-left text-sm leading-5 hover:bg-row-hover'
  const pick = (fn: (r: RoundVM) => void) => () => {
    setOpen(false)
    fn(r)
  }
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label={`More actions for ${r.title}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className={`flex ${big ? 'size-11 rounded-tile' : 'size-9 rounded-lg'} cursor-pointer items-center justify-center border border-grey-200 bg-white text-body-text transition-colors hover:border-primary-light hover:text-primary`}>
        <Icon name="more" size={18} sw={2.6} />
      </button>
      {open && (
        <div role="menu" className="menu-in absolute top-[calc(100%+6px)] right-0 z-20 flex w-48 flex-col overflow-hidden rounded-lg border border-grey-200 bg-card py-1 shadow-tooltip">
          {/* every running round has the same three actions, whatever its state */}
          <button type="button" role="menuitem" onClick={pick(actions.edit)} className={`${item} text-body-text`}>Edit Round</button>
          <button type="button" role="menuitem" onClick={pick(actions.end)} className={`${item} text-body-text`}>End Round</button>
          <span className="my-1 h-px bg-grey-200" />
          <button type="button" role="menuitem" onClick={pick(actions.cancel)} className={`${item} text-danger`}>Cancel Round</button>
        </div>
      )}
    </div>
  )
}
