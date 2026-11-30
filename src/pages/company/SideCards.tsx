import { useState } from 'react'
import { completionUnits, dayStr, unitCompletion, type Joiner, type OverdueEvaluator, type SetupStep } from '../../data/company'
import { Card, Chip, Empty, Icon, Ring, Skel, TextLink } from '../dashboard/shared'
import { Avatar } from './ResultsCard'
import { TabSwitch } from './InsightCards'
import { type RoundVM } from './RoundsCard'

/* ---------- Needs Your Attention ---------- */

export type Sev = 'critical' | 'warning' | 'info'
export type AttentionItem = { id: string; sev: Sev; title: string; detail: string; meta: string; action: string; onAction: () => void; primary?: boolean }
const SEV: Record<Sev, { bg: string; stroke: string; fg: string }> = {
  critical: { bg: 'var(--color-danger-bg)', stroke: 'var(--color-danger-stroke)', fg: 'var(--color-danger)' },
  warning: { bg: 'var(--color-warning-bg)', stroke: 'var(--color-warning-stroke)', fg: 'var(--color-warning-fg)' },
  info: { bg: 'var(--color-info-bg)', stroke: 'var(--color-info-stroke)', fg: 'var(--color-info)' },
}

// Figma "Needs Your Attention" (30680:293): built like My Dashboard's "Latest Updates" — "Needs Action" for critical
// items (highlighted, red dot), "Heads Up" for the rest; each item = title, one line of detail, status and a link.
export function AttentionCard({ items, loading }: { items: AttentionItem[]; loading: boolean }) {
  const crit = items.filter((i) => i.sev === 'critical')
  const rest = items.filter((i) => i.sev !== 'critical')
  const scroll = items.length > 4
  const Item = ({ a }: { a: AttentionItem }) => {
    const s = SEV[a.sev]
    const hot = a.sev === 'critical'
    return (
      <div role="listitem" className={`flex shrink-0 items-start gap-3 rounded-lg px-3 py-2.5 ${hot ? 'bg-row-hover' : 'bg-white'}`}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border" style={{ background: s.bg, borderColor: s.stroke }}><Icon name="target" color={s.fg} /></span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={`text-sm leading-5 text-heading ${hot ? 'font-semibold' : 'font-medium'}`}>{a.title}</span>
          <span className="text-sm leading-5 text-body-text">{a.detail}</span>
          <span className="flex flex-wrap items-center gap-x-2 text-xs leading-4 text-light-text">
            {a.meta}
            <button type="button" onClick={a.onAction} className="inline-flex cursor-pointer items-center gap-1 font-medium text-primary hover:text-primary-dark">{a.action} <Icon name="arrow" size={12} /></button>
          </span>
        </span>
        {hot && <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-danger" />}
      </div>
    )
  }
  return (
    <Card id="co-attention" busy={loading} title={<>Needs Your Attention{!loading && items.length > 0 && <span className={`rounded-full px-2 py-0.5 text-xs leading-4 font-medium text-white ${crit.length ? 'bg-danger' : 'bg-primary'}`}>{items.length}</span>}</>} gap="gap-3">
      {loading ? (
        [0, 1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3 p-3">
            <span className="size-8 shrink-0 rounded-full bg-grey-200" />
            <span className="flex flex-1 flex-col gap-2"><Skel className="h-3 w-1/2" /><Skel className="h-2.5 w-11/12" /><Skel className="h-2 w-1/4" /></span>
          </div>
        ))
      ) : items.length === 0 ? (
        <Empty icon="check" title="All Clear" text="Nothing needs your action right now. New issues with rounds, results or setup show up here." />
      ) : (
        <div className="relative -mx-1 flex min-h-0 flex-1 flex-col">
          <div role="list" tabIndex={scroll ? 0 : undefined} aria-label={scroll ? `${items.length} items, scroll for more` : undefined} className={`flex flex-col gap-2 px-1 ${scroll ? 'thin-scroll max-h-120 overflow-y-auto overscroll-contain pb-4 xl:[[data-grow]_&]:max-h-none xl:[[data-grow]_&]:min-h-120 xl:[[data-grow]_&]:flex-1 xl:[[data-grow]_&]:basis-0 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-primary' : ''}`}>
            {crit.length > 0 && <p className="px-1 text-xs leading-4 font-semibold text-danger-dark">Needs Action</p>}
            {crit.map((a) => <Item key={a.id} a={a} />)}
            {rest.length > 0 && <p className={`px-1 text-xs leading-4 font-semibold text-light-text ${crit.length ? 'pt-1' : ''}`}>Heads Up</p>}
            {rest.map((a) => <Item key={a.id} a={a} />)}
          </div>
          {scroll && <span aria-hidden="true" className="pointer-events-none absolute inset-x-1 bottom-0 h-6 bg-linear-to-t from-card to-transparent" />}
        </div>
      )}
    </Card>
  )
}

/* ---------- Finish Setting Up (Super Admin, until every step is done) — Figma 30680:293 ---------- */

export function SetupCard({ steps, canHide, onHide }: { steps: SetupStep[]; canHide: boolean; onHide: () => void }) {
  const done = steps.filter((s) => s.done >= s.total).length
  const pct = Math.round((done / steps.length) * 100)
  const next = steps.find((s) => s.done < s.total)
  return (
    <section id="co-setup" aria-labelledby="co-setup-title" className="flex min-w-0 scroll-mt-20 flex-col gap-4 rounded-xl border border-primary-light bg-card p-5 shadow-focus-card">
      <div className="flex items-center gap-3">
        <Ring value={pct} size={44} stroke={4.5} color="var(--color-primary)" track="var(--color-grey-150)" label={`Setup ${pct}% complete`}>
          <span className="text-2xs leading-3.5 font-bold text-heading">{pct}%</span>
        </Ring>
        <span className="flex flex-col">
          <h3 id="co-setup-title" className="text-base leading-6 font-semibold text-heading">Finish Setting Up</h3>
          <span className="text-xs leading-4 text-light-text">{done} of {steps.length} steps complete</span>
        </span>
      </div>
      <ol className="flex flex-col">
        {steps.map((s) => {
          const ok = s.done >= s.total
          const prog = !ok && s.done > 0
          return (
            <li key={s.name}>
              <a href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-3 rounded-lg px-1 py-2 transition-colors hover:bg-row-hover">
                <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 ${ok ? 'border-success bg-success' : prog ? 'border-primary bg-white' : 'border-border bg-white'}`}>
                  {ok && <Icon name="check" size={11} color="var(--color-white)" sw={3.2} />}
                  {prog && <span className="size-2 rounded-full bg-primary" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm leading-5 text-heading">{s.name}</span>
                  <span className="text-xs leading-4 text-light-text">{ok ? 'Completed' : prog ? 'In progress' : 'Not started'} · {s.done} of {s.total}</span>
                </span>
                <Icon name="chev" size={16} color="var(--color-light-text)" />
              </a>
            </li>
          )
        })}
      </ol>
      {next && <button type="button" className="h-10 cursor-pointer rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-dark">Continue: {next.name}</button>}
      {canHide && <button type="button" onClick={onHide} className="h-9 w-fit cursor-pointer rounded-lg border border-grey-200 bg-white px-3.5 text-sm font-medium text-body-text transition-colors hover:bg-grey-light">Hide for Now</button>}
    </section>
  )
}

/* ---------- Recently Joined — table (Employee | Joining Date) ---------- */

const NEW_TONE = { bg: 'var(--color-success-bg)', stroke: 'var(--color-success-stroke)', fg: 'var(--color-success-dark)' }
const ErrBox = ({ title, onRetry }: { title: string; onRetry?: () => void }) => (
  <div role="alert" className="flex flex-col items-center gap-2 rounded-lg bg-danger-bg px-4 py-6 text-center">
    <span className="flex size-10 items-center justify-center rounded-full border border-danger-stroke bg-white"><Icon name="alert" size={18} color="var(--color-danger)" /></span>
    <p className="text-sm leading-5 font-semibold text-heading">{title}</p>
    <p className="text-xs-plus leading-4.5 text-light-text">Something went wrong. Please try again.</p>
    <button type="button" onClick={onRetry} className="mt-1 h-8 cursor-pointer rounded-lg border border-grey-200 bg-white px-3.5 text-xs-plus font-medium text-heading hover:border-primary-light">Try Again</button>
  </div>
)
export { ErrBox }

export function JoinersCard({ joiners, loading, admin, you, error, onRetry }: { joiners: Joiner[]; loading: boolean; admin: boolean; you: { name: string; role: string }; error?: boolean; onRetry?: () => void }) {
  const head = <div className="flex justify-between border-b border-grey-200 pb-2 text-xs leading-4 font-medium text-body-text"><span>Employee</span><span>Joining Date</span></div>
  const Row = ({ name, sub, date, isNew }: { name: string; sub: string; date: string; isNew: boolean }) => (
    <div className="flex items-center gap-3 border-b border-grey-200 py-2.5 last:border-b-0">
      <span className="rounded-full border-2 border-primary-light"><Avatar name={name} size={30} /></span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5 text-sm leading-5 font-medium text-heading"><span className="truncate">{name}</span>{isNew && <Chip tone={NEW_TONE}>New</Chip>}</span>
        <span className="truncate text-xs leading-4 text-light-text">{sub}</span>
      </span>
      <span className="text-xs leading-4 whitespace-nowrap text-body-text">{date}</span>
    </div>
  )
  return (
    <Card title="Recently Joined" aside={!error && <TextLink>View All Employees</TextLink>} gap="gap-2" busy={loading}>
      {loading ? (
        [0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 py-1.5">
            <span className="size-8 shrink-0 rounded-full bg-grey-150" />
            <span className="flex flex-1 flex-col gap-1.5"><Skel className="h-2.5 w-1/2" /><Skel className="h-2 w-1/3" /></span>
          </div>
        ))
      ) : error ? (
        <>
          <ErrBox title="Could Not Load Recent Employees" onRetry={onRetry} />
          {head}
        </>
      ) : joiners.length === 0 ? (
        <>
          {head}
          <Row name={you.name} sub={you.role} date={dayStr(-3)} isNew />
          <p className="pt-2 text-sm leading-5 text-light-text">Add or import your team to start evaluating.</p>
          {admin && <button type="button" className="h-9 w-fit cursor-pointer rounded-lg border border-primary bg-white px-3.5 text-sm font-medium text-primary transition-colors hover:bg-row-hover">Add Employees</button>}
        </>
      ) : (
        <>
          {head}
          {joiners.map((j) => <Row key={j.name} name={j.name} sub={`${j.job} · ${j.level}`} date={dayStr(j.joined)} isNew={j.joined >= -10} />)}
        </>
      )}
    </Card>
  )
}

/* ---------- Round Progress (Figma: one card, tabs By evaluator / By department) — why the running rounds are slow ---------- */

const heat = (v: number) => (v >= 80 ? { bg: 'var(--color-success-bg)', fg: 'var(--color-success-dark)' } : v >= 50 ? { bg: 'var(--color-warning-bg)', fg: 'var(--color-warning-fg)' } : { bg: 'var(--color-danger-bg)', fg: 'var(--color-danger-dark)' })

export function RoundProgressCard({ people, rounds, team, reminded, onRemind, onRemindAll }: { people: OverdueEvaluator[]; rounds: RoundVM[]; team: boolean; reminded: Record<string, boolean>; onRemind: (p: OverdueEvaluator) => void; onRemindAll: (ps: OverdueEvaluator[]) => void }) {
  const [tab, setTab] = useState<'ev' | 'dept'>('ev')
  const live = people.filter((p) => p.rounds.some((id) => rounds.some((r) => r.id === id)))
  const left = live.filter((p) => !reminded[p.id])
  const forms = live.reduce((s, p) => s + p.forms, 0)
  const units = completionUnits(team)
  const cols = rounds.slice(0, 4)
  const word = team ? 'Team' : 'Department'
  const legend = [['var(--color-danger-bg)', 'Below 50%'], ['var(--color-warning-bg)', '50–79%'], ['var(--color-success-bg)', '80% or more']]
  return (
    <Card
      id="co-evaluators"
      title="Round Progress"
      sub={tab === 'ev' ? `Why rounds are slow · ${live.length} evaluators hold ${forms} pending forms` : `Why rounds are slow · share of forms submitted per ${word.toLowerCase()}`}
      aside={tab === 'ev' && left.length > 0 && <button type="button" onClick={() => onRemindAll(left)} className="flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-medium text-white transition-colors hover:bg-primary-dark"><Icon name="bell" size={15} color="var(--color-white)" /> Remind All ({left.length})</button>}
      gap="gap-3"
    >
      <TabSwitch value={tab} onChange={setTab} options={[['ev', 'By evaluator'], ['dept', `By ${word.toLowerCase()}`]]} label="Round progress view" />
      {tab === 'ev' ? (
        live.length === 0 ? (
          <Empty icon="check" title="Everyone Is on Track" text="No evaluator has pending forms in the active rounds." />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-grey-200">
            <table className="w-full min-w-140 text-left text-sm leading-5">
              <thead className="bg-grey-light">
                <tr className="text-xs leading-4 text-body-text">
                  <th scope="col" className="px-3 py-2 font-medium">Evaluator</th>
                  <th scope="col" className="px-3 py-2 font-medium">Pending forms</th>
                  <th scope="col" className="px-3 py-2 font-medium">Waiting since</th>
                  {!team && <th scope="col" className="px-3 py-2 font-medium">Manager</th>}
                  <th scope="col" className="px-3 py-2"><span className="sr-only">Action</span></th>
                </tr>
              </thead>
              <tbody>
                {live.map((p) => {
                  const age = -p.since
                  const n = p.rounds.filter((id) => rounds.some((r) => r.id === id)).length
                  const hot = p.forms >= 8 ? { bg: 'var(--color-danger-bg)', fg: 'var(--color-danger-dark)' } : p.forms >= 6 ? { bg: 'var(--color-warning-bg)', fg: 'var(--color-warning-fg)' } : { bg: 'var(--color-grey-150)', fg: 'var(--color-body-text)' }
                  return (
                    <tr key={p.id} className="border-t border-grey-200">
                      <td className="px-3 py-2">
                        <span className="flex items-center gap-2.5">
                          <span className="rounded-full border-2 border-primary-light"><Avatar name={p.name} size={28} /></span>
                          <span className="flex flex-col">
                            <span className="font-medium text-heading">{p.name}</span>
                            <span className="text-xs leading-4 text-light-text">{p.unit} · {n} round{n === 1 ? '' : 's'}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-2"><span className="inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold" style={{ background: hot.bg, color: hot.fg }}>{p.forms}</span></td>
                      <td className="px-3 py-2 whitespace-nowrap text-danger-dark">{dayStr(p.since, false)} · {age} days</td>
                      {!team && <td className="px-3 py-2 whitespace-nowrap text-body-text">{p.manager}</td>}
                      <td className="px-3 py-2 text-right">
                        {reminded[p.id] ? (
                          <span className="inline-flex items-center gap-1.5 text-xs leading-4 font-medium text-success-dark"><Icon name="check" size={14} sw={2.6} /> Reminded</span>
                        ) : (
                          <button type="button" onClick={() => onRemind(p)} className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-primary bg-white px-3 text-xs-plus font-medium text-primary hover:bg-row-hover"><Icon name="bell" size={14} /> Remind</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      ) : (
        <>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-2xs leading-3.5 text-light-text">
            {legend.map(([c, l]) => <span key={l} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm border border-black/5" style={{ background: c }} />{l}</span>)}
            <span>— Not in round</span>
          </span>
          <div className="overflow-x-auto">
            <table className="w-full min-w-120 table-fixed border-separate border-spacing-1 text-sm leading-5">
              <thead>
                <tr className="text-xs leading-4 text-body-text">
                  <th scope="col" className="w-36 px-2 py-1.5 text-left font-medium">{word}</th>
                  {cols.map((r) => <th key={r.id} scope="col" className="truncate px-2 py-1.5 text-center font-medium" title={r.title}>{r.title}</th>)}
                </tr>
              </thead>
              <tbody>
                {units.map((u) => (
                  <tr key={u}>
                    <th scope="row" className="px-2 py-2 text-left font-normal text-heading">{u}</th>
                    {cols.map((r) => {
                      const v = unitCompletion(r.id, team).find(([n]) => n === u)?.[1] ?? null
                      const t = v == null ? null : heat(v)
                      return <td key={r.id} className="rounded-md py-2 text-center text-xs font-semibold" style={t ? { background: t.bg, color: t.fg } : { color: 'var(--color-light-text)' }}>{v == null ? '—' : `${v}%`}</td>
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  )
}
