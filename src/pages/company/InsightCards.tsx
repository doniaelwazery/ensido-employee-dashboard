import { useState } from 'react'
import { type Gap, type Mover } from '../../data/company'
import { Card, Chip, Empty, Icon, TextLink, type PATHS } from '../dashboard/shared'
import { Avatar } from './ResultsCard'

/* ---------- Trends Across Rounds (Figma: "Phase 2" — needs a trends endpoint for the last 6 rounds) ----------
   Two lines across the last six rounds: average score and participation rate. */
export function TrendsCard({ rows, team }: { rows: [string, number, number][]; team: boolean }) {
  const W = 320, H = 120, lo = 60, hi = 100
  const x = (i: number) => (rows.length < 2 ? W / 2 : (i / (rows.length - 1)) * W)
  const y = (v: number) => H - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * H
  const path = (k: 1 | 2) => rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(r[k]).toFixed(1)}`).join(' ')
  return (
    <Card id="co-trends" title="Trends Across Rounds" aside={<span className="rounded-full border border-grey-200 bg-grey-150 px-2 py-0.5 text-2xs leading-3.5 font-medium text-body-text">Phase 2</span>} gap="gap-3">
      {rows.length < 2 ? (
        <p className="text-sm leading-5 text-light-text">Trends appear after two completed rounds.</p>
      ) : (
        <>
          <svg role="img" aria-label={`${team ? 'Your teams' : 'Company'}: ${rows.map((r) => `${r[0]} average ${r[1]}%, participation ${r[2]}%`).join('; ')}`} viewBox={`-6 -6 ${W + 12} ${H + 12}`} className="h-36 w-full overflow-visible">
            {[0, 0.5, 1].map((g) => <line key={g} x1={0} x2={W} y1={g * H} y2={g * H} stroke="var(--color-grey-200)" strokeDasharray="3 4" />)}
            <path d={path(2)} fill="none" stroke="var(--color-success)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={path(1)} fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs leading-4 text-body-text">
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 rounded bg-primary" />Average score</span>
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 rounded bg-success" />Participation rate</span>
          </div>
        </>
      )}
      <p className="text-2xs leading-3.5 text-light-text">Needs a trends endpoint for the last 6 rounds.</p>
    </Card>
  )
}

function TrendsBody({ rows, team }: { rows: [string, number, number][]; team: boolean }) {
  const W = 320, H = 120, lo = 60, hi = 100
  const x = (i: number) => (rows.length < 2 ? W / 2 : (i / (rows.length - 1)) * W)
  const y = (v: number) => H - ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * H
  const path = (k: 1 | 2) => rows.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(r[k]).toFixed(1)}`).join(' ')
  return (
    <>
      {(
        <>
          <svg role="img" aria-label={`${team ? 'Your teams' : 'Company'}: ${rows.map((r) => `${r[0]} average ${r[1]}%, participation ${r[2]}%`).join('; ')}`} viewBox={`-6 -6 ${W + 12} ${H + 12}`} className="h-36 w-full overflow-visible">
            {[0, 0.5, 1].map((g) => <line key={g} x1={0} x2={W} y1={g * H} y2={g * H} stroke="var(--color-grey-200)" strokeDasharray="3 4" />)}
            <path d={path(2)} fill="none" stroke="var(--color-success)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            <path d={path(1)} fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs leading-4 text-body-text">
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 rounded bg-primary" />Average score</span>
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 rounded bg-success" />Participation rate</span>
          </div>
        </>
      )}
      <p className="text-2xs leading-3.5 text-light-text">Needs a trends endpoint for the last 6 rounds.</p>
    </>
  )
}

/* ---------- Biggest Movers ---------- */
export function MoversCard({ up, down, label }: { up: Mover[]; down: Mover[]; label: string }) {
  const Group = ({ title, list, good }: { title: string; list: Mover[]; good: boolean }) => (
    <div className="flex flex-col">
      <p className="flex items-center gap-1.5 pb-1 text-xs leading-4 font-semibold" style={{ color: good ? 'var(--color-success-dark)' : 'var(--color-danger-dark)' }}>
        <Icon name="up" size={12} sw={2.6} className={good ? '' : 'rotate-180'} /> {title}
      </p>
      {list.map((m) => {
        const d = m.to - m.from
        return (
          <div key={m.name} className="flex items-center gap-3 py-2">
            <span className="rounded-full border-2 border-primary-light"><Avatar name={m.name} size={28} /></span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm leading-5 font-medium text-heading">{m.name}</span>
              <span className="truncate text-xs leading-4 text-light-text">{m.unit} · {m.from}% → {m.to}%</span>
            </span>
            <Chip tone={good ? { bg: 'var(--color-success-bg)', stroke: 'var(--color-success-stroke)', fg: 'var(--color-success-dark)' } : { bg: 'var(--color-danger-bg)', stroke: 'var(--color-danger-stroke)', fg: 'var(--color-danger-dark)' }}>{d > 0 ? '+' : '−'}{Math.abs(d)}</Chip>
          </div>
        )
      })}
    </div>
  )
  return (
    <Card id="co-movers" title="Biggest Movers" sub={label} gap="gap-2">
      <Group title="Most Improved" list={up} good />
      <Group title="Biggest Declines" list={down} good={false} />
    </Card>
  )
}

function MoversBody({ up, down, label }: { up: Mover[]; down: Mover[]; label: string }) {
  const Group = ({ title, list, good }: { title: string; list: Mover[]; good: boolean }) => (
    <div className="flex flex-col">
      <p className="flex items-center gap-1.5 pb-1 text-xs leading-4 font-semibold" style={{ color: good ? 'var(--color-success-dark)' : 'var(--color-danger-dark)' }}>
        <Icon name="up" size={12} sw={2.6} className={good ? '' : 'rotate-180'} /> {title}
      </p>
      {list.map((m) => {
        const d = m.to - m.from
        return (
          <div key={m.name} className="flex items-center gap-3 py-2">
            <span className="rounded-full border-2 border-primary-light"><Avatar name={m.name} size={28} /></span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm leading-5 font-medium text-heading">{m.name}</span>
              <span className="truncate text-xs leading-4 text-light-text">{m.unit} · {m.from}% → {m.to}%</span>
            </span>
            <Chip tone={good ? { bg: 'var(--color-success-bg)', stroke: 'var(--color-success-stroke)', fg: 'var(--color-success-dark)' } : { bg: 'var(--color-danger-bg)', stroke: 'var(--color-danger-stroke)', fg: 'var(--color-danger-dark)' }}>{d > 0 ? '+' : '−'}{Math.abs(d)}</Chip>
          </div>
        )
      })}
    </div>
  )
  return (
    <div id="co-movers" className="flex flex-col gap-2">
      <span className="text-xs leading-4 text-light-text">Biggest changes · {label}</span>
      <Group title="Most Improved" list={up} good />
      <Group title="Biggest Declines" list={down} good={false} />
    </div>
  )
}

/* ---------- Average Score by Department (proposed section): horizontal bars on a 50–100% scale + company average line ---------- */
export function AvgByUnitCard({ units, avg, round, team }: { units: [string, number][]; avg: number; round: string; team: boolean }) {
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - 50) / 50) * 100))}%`
  return (
    <Card title={`Average Score by ${team ? 'Team' : 'Department'}`} sub={`${round} · scale 50–100%`} gap="gap-3">
      <div role="img" aria-label={units.map(([n, v]) => `${n} ${v}%`).join(', ')} className="flex flex-col gap-2">
        {[...units].sort((a, b) => b[1] - a[1]).map(([n, v]) => (
          <div key={n} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-xs leading-4">
            <span className="truncate text-body-text" title={n}>{n}</span>
            <span className="relative h-3.5 rounded-sm bg-grey-150">
              <span className="fill-x absolute inset-y-0 left-0 rounded-sm" style={{ width: pos(v), background: v >= avg ? 'var(--color-success)' : 'var(--color-info)' }} />
              <span aria-hidden="true" className="absolute -inset-y-1 w-px bg-heading/50" style={{ left: pos(avg) }} />
            </span>
            <span className="text-right font-semibold text-heading">{v}%</span>
          </div>
        ))}
      </div>
      <p className="flex items-center gap-2 text-2xs leading-3.5 text-light-text"><span className="h-3 w-px bg-heading/50" />{team ? 'Teams' : 'Company'} average {avg}%</p>
    </Card>
  )
}

export function AvgByUnitBody({ units, avg, team }: { units: [string, number][]; avg: number; team: boolean }) {
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - 50) / 50) * 100))}%`
  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs leading-4 text-light-text">Average score by {team ? 'team' : 'department'} · scale 50–100%</span>
      <div role="img" aria-label={units.map(([n, v]) => `${n} ${v}%`).join(', ')} className="flex flex-col gap-2">
        {[...units].sort((a, b) => b[1] - a[1]).map(([n, v]) => (
          <div key={n} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-xs leading-4">
            <span className="truncate text-body-text" title={n}>{n}</span>
            <span className="relative h-3.5 rounded-sm bg-grey-150">
              <span className="fill-x absolute inset-y-0 left-0 rounded-sm" style={{ width: pos(v), background: v >= avg ? 'var(--color-success)' : 'var(--color-info)' }} />
              <span aria-hidden="true" className="absolute -inset-y-1 w-px bg-heading/50" style={{ left: pos(avg) }} />
            </span>
            <span className="text-right font-semibold text-heading">{v}%</span>
          </div>
        ))}
      </div>
      <p className="flex items-center gap-2 text-2xs leading-3.5 text-light-text"><span className="h-3 w-px bg-heading/50" />{team ? 'Teams' : 'Company'} average {avg}%</p>
    </div>
  )
}

/* ---------- Setup Gaps ---------- */
const GAP_ICON: Record<string, keyof typeof PATHS> = { 'Job titles missing competencies': 'policy', 'Evaluator matrices incomplete': 'clip', 'Employees without a manager': 'people', 'On-demand groups missing competencies': 'target', 'Pending invitations': 'bell' }
const GAP_TONE = {
  critical: { bg: 'var(--color-danger-bg)', stroke: 'var(--color-danger-stroke)', fg: 'var(--color-danger-dark)' },
  warning: { bg: 'var(--color-warning-bg)', stroke: 'var(--color-warning-stroke)', fg: 'var(--color-warning-fg)' },
  info: { bg: 'var(--color-info-bg)', stroke: 'var(--color-info-stroke)', fg: 'var(--color-info-dark)' },
}
export function GapsCard({ gaps }: { gaps: Gap[] }) {
  return (
    <Card title="Setup Gaps" sub={gaps.length ? 'Fix these to keep rounds accurate' : undefined} gap="gap-1">
      {gaps.length === 0 ? (
        <Empty icon="check" title="No Setup Gaps" text="Every employee has a manager, job titles have competencies and all invitations are accepted." />
      ) : (
        gaps.map((g) => {
          const t = GAP_TONE[g.sev]
          return (
            <a key={g.label} href="#" onClick={(e) => e.preventDefault()} title={g.action} className="flex items-center gap-3 rounded-lg py-2 transition-colors hover:bg-row-hover">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md" style={{ background: t.bg }}><Icon name={GAP_ICON[g.label] ?? 'alert'} size={14} color={t.fg} /></span>
              <span className="min-w-0 flex-1 text-sm leading-5 text-body-text">{g.label}</span>
              <Chip tone={t}>{g.count}</Chip>
              <Icon name="chev" size={14} color="var(--color-light-text)" />
            </a>
          )
        })
      )}
    </Card>
  )
}

/* ---------- ensidoMate Insights (PM: "Ensido AI Insights · Beta") ---------- */
export type Insight = { tone: 'critical' | 'good' | 'warning'; text: string; link: string; target: string }
export function AiInsightsCard({ insights, source, jump }: { insights: Insight[]; source: string; jump: (id: string) => void }) {
  const [hidden, setHidden] = useState(false)
  const dot = { critical: 'var(--color-danger)', good: 'var(--color-success)', warning: 'var(--color-warning)' }
  return (
    <section
      aria-labelledby="co-ai"
      className="ai-border @container relative flex flex-col gap-4 overflow-hidden rounded-xl border-2 border-transparent p-6"
      style={{
        /* faint lavender wash inside; the 2px ring is the landing page's looping colour gradient (see .ai-border in index.css) */
        background:
          'linear-gradient(160deg, color-mix(in srgb, var(--color-purple-bg) 70%, var(--color-card)), var(--color-card) 45%) padding-box, ' +
          'conic-gradient(from var(--ai-angle), #7c3aed, #db2777, #f97316, #facc15, #ef4444, #7c3aed) border-box',
      }}
    >
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(closest-side, var(--color-purple), var(--color-primary), transparent)' }} />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-purple-stroke bg-purple-bg">
            {/* same 4-point star as the ensidoMate sidebar button (Figma Sidebar → Button → Vector); white there, brand gradient on this light tile */}
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <defs>
                <linearGradient id="co-ai-star" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--color-purple)" />
                  <stop offset="1" stopColor="var(--color-primary)" />
                </linearGradient>
              </defs>
              <path d="M10 0L12.12 7.88L20 10L12.12 12.12L10 20L7.88 12.12L0 10L7.88 7.88L10 0Z" fill="url(#co-ai-star)" />
            </svg>
          </span>
          <span className="flex min-w-0 flex-col">
            <h3 id="co-ai" className="flex items-center gap-2 text-base leading-6 font-semibold text-heading">
              Ensido AI Insights
            </h3>
            <span className="text-xs leading-4 text-light-text">{source} · Beta</span>
          </span>
        </div>
        <span className="flex items-center gap-4">
          <button type="button" aria-expanded={!hidden} onClick={() => setHidden(!hidden)} className="cursor-pointer text-sm font-medium text-primary hover:text-primary-dark">{hidden ? 'Show insights' : 'Hide insights'}</button>
          <button type="button" className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-primary bg-white px-3.5 text-sm font-medium text-primary transition-colors hover:bg-body-bg">
            <Icon name="plus" size={14} /> Ask a Follow-up
          </button>
        </span>
      </div>
      {!hidden && <div className={`relative grid grid-cols-1 gap-3 ${insights.length >= 3 ? '@2xl:grid-cols-3' : insights.length === 2 ? '@lg:grid-cols-2' : ''}`}>
        {insights.map((x, i) => (
          <div key={i} className="rise flex flex-col justify-between gap-3 rounded-tile border border-grey-200 bg-card p-4" style={{ animationDelay: `${120 + i * 80}ms` }}>
            <p className="flex gap-2.5 text-sm leading-5 text-heading">
              <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: dot[x.tone] }} />
              {x.text}
            </p>
            <TextLink arrow onClick={() => jump(x.target)} className="text-xs-plus">{x.link}</TextLink>
          </div>
        ))}
      </div>}
    </section>
  )
}

/* ---------- Quick Actions (small shortcuts under Trends; every target is an existing Ensido page) ---------- */
export type QuickAction = { icon: 'people' | 'clip' | 'target' | 'chart' | 'bell' | 'policy'; label: string; hint: string; onClick: () => void }
export function QuickActionsCard({ actions }: { actions: QuickAction[] }) {
  return (
    <Card title="Quick Actions" gap="gap-3">
      <div className="grid flex-1 auto-rows-fr grid-cols-2 gap-2.5">
        {actions.map((a) => (
          <button key={a.label} type="button" onClick={a.onClick} className="group flex min-w-0 cursor-pointer items-center gap-2.5 rounded-tile border border-grey-200 bg-card p-3 text-left transition-colors hover:border-primary-light hover:bg-row-hover">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-row-hover text-primary transition-colors group-hover:bg-primary-lighter">
              <Icon name={a.icon} size={16} color="var(--color-primary)" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm leading-5 font-medium text-heading">{a.label}</span>
              <span className="truncate text-2xs leading-3.5 text-light-text">{a.hint}</span>
            </span>
          </button>
        ))}
      </div>
    </Card>
  )
}

/** Small segmented tabs used inside cards (same look as the results card tabs). */
export function TabSwitch<K extends string>({ value, onChange, options, label }: { value: K; onChange: (k: K) => void; options: [K, string][]; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex w-fit gap-0.5 rounded-lg border border-grey-200 p-0.5">
      {options.map(([k, l]) => (
        <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className={`h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors ${value === k ? 'bg-row-hover text-primary' : 'text-light-text hover:text-body-text'}`}>{l}</button>
      ))}
    </div>
  )
}

/* ---------- Performance Over Time (Figma: one card, tabs Trends / Movers) ---------- */
export function PerformanceOverTimeCard({ rows, team, movers, label }: { rows: [string, number, number][]; team: boolean; movers: { up: Mover[]; down: Mover[] }; label: string }) {
  const [tab, setTab] = useState<'trends' | 'movers'>('trends')
  const enough = rows.length >= 2
  return (
    <Card id="co-trends" title="Performance Over Time" aside={tab === 'trends' && <span className="rounded-full border border-grey-200 bg-grey-150 px-2 py-0.5 text-2xs leading-3.5 font-medium text-body-text">Phase 2</span>} gap="gap-3">
      <TabSwitch value={tab} onChange={setTab} options={[['trends', 'Trends'], ['movers', 'Movers']]} label="Performance over time view" />
      {!enough ? (
        <p className="text-sm leading-5 text-light-text">Trends and movers appear after two completed rounds.</p>
      ) : tab === 'trends' ? (
        <TrendsBody rows={rows} team={team} />
      ) : (
        <MoversBody up={movers.up} down={movers.down} label={label} />
      )}
    </Card>
  )
}
