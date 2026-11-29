import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BANDS, bandOf, COMPETENCIES, competencyScores, scoreBins, type CompletedRound, type Person, type ResultScope } from '../../data/company'
import { Empty, Icon, Skel, TextLink } from '../dashboard/shared'


export function initials(name: string) {
  const p = name.trim().split(/\s+/)
  return (p[0][0] + (p[1]?.[0] ?? '')).toUpperCase()
}
const AV = [['var(--color-primary-lighter)', 'var(--color-primary-dark)'], ['var(--color-success-bg)', 'var(--color-success-dark)'], ['var(--color-warning-bg)', 'var(--color-warning-fg)'], ['var(--color-danger-bg)', 'var(--color-danger-dark)'], ['var(--color-info-bg)', 'var(--color-info-dark)']]
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const [bg, fg] = AV[h % AV.length]
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center justify-center rounded-full text-xs font-semibold" style={{ width: size, height: size, background: bg, color: fg }}>
      {initials(name)}
    </span>
  )
}

/** Figma "Consolidated Round Reports" (30680:293): round pills, consolidated notice, five stats, Performance Bands
    (Bands / Bars / Distribution / Radar) and the Performance Snapshot lists. */
export function ResultsCard({ rounds, team, loading, error, onRetry }: { rounds: CompletedRound[]; team: boolean; loading: boolean; error: boolean; onRetry: () => void }) {
  const [idx, setIdx] = useState(0)
  const [view, setView] = useState<'bands' | 'bars' | 'dist' | 'radar'>('bands')
  const [snap, setSnap] = useState<'top' | 'low' | null>(null)
  const [readySeen, setReadySeen] = useState(false)
  const [open, setOpen] = useState(true)
  const i = Math.min(idx, rounds.length - 1)
  const round = rounds[i]
  const prev = rounds[i + 1]
  const s = round ? (team ? round.team : round.company) : null
  const scope = team ? ' · your teams only' : ''

  return (
    <section id="co-results" aria-labelledby="co-results-title" aria-busy={loading} className="flex min-w-0 scroll-mt-20 flex-col gap-5 rounded-xl border border-grey-200 bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 id="co-results-title" className="text-base leading-6 font-semibold text-heading">Consolidated Round Reports</h3>
          {round && !loading && !error && <span className="text-xs leading-4 text-light-text">Published {round.published}{scope}</span>}
        </div>
        {round && !loading && !error && (
          <div className="flex items-center gap-3">
            <TextLink arrow>Open Full Results</TextLink>
            <button type="button" aria-expanded={open} aria-label={open ? 'Collapse results' : 'Expand results'} onClick={() => setOpen(!open)} className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-grey-200 bg-white text-body-text hover:border-primary-light">
              <Icon name="down" size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-5 gap-3">{[0, 1, 2, 3, 4].map((k) => <Skel key={k} className="h-14 rounded-lg" />)}</div>
          <Skel className="h-4 rounded-full" />
          <Skel className="h-56 rounded-lg" />
        </div>
      ) : error ? (
        <div role="alert" className="flex flex-col items-center gap-2 rounded-lg bg-danger-bg px-4 py-8 text-center">
          <span className="flex size-10 items-center justify-center rounded-full border border-danger-stroke bg-white"><Icon name="alert" size={18} color="var(--color-danger)" /></span>
          <p className="text-sm leading-5 font-semibold text-heading">Could Not Load Round Results</p>
          <p className="text-xs-plus leading-4.5 text-light-text">Something went wrong. Please try again.</p>
          <button type="button" onClick={onRetry} className="mt-1 h-8 cursor-pointer rounded-lg border border-primary bg-white px-3.5 text-xs-plus font-medium text-primary hover:bg-row-hover">Try Again</button>
        </div>
      ) : !round || !s ? (
        <div className="flex flex-col items-center gap-2 rounded-lg bg-grey-light px-4 py-10 text-center">
          <span className="empty-icon flex size-12 items-center justify-center rounded-full border border-grey-200 bg-white text-primary-light"><Icon name="chart" size={22} color="var(--color-primary)" /></span>
          <p className="text-sm leading-5 font-semibold text-heading">No Consolidated Rounds Yet</p>
          <p className="max-w-90 text-xs-plus leading-4.5 text-light-text">When a round is consolidated, its performance snapshot and performance bands will appear here.</p>
        </div>
      ) : open ? (
        <>
          <div role="tablist" aria-label="Consolidated rounds" className="flex flex-wrap gap-2">
            {rounds.map((r, k) => (
              <button key={r.id} type="button" role="tab" aria-selected={k === i} onClick={() => setIdx(k)} className={`h-9 cursor-pointer rounded-full border px-4 text-xs-plus font-medium transition-colors ${k === i ? 'border-primary-light bg-row-hover text-primary' : 'border-grey-200 bg-white text-heading hover:border-primary-light'}`}>{r.title}</button>
            ))}
          </div>

          {i === 0 && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-success-stroke bg-success-bg px-4 py-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success"><Icon name="check" size={14} sw={3} color="var(--color-white)" /></span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm leading-5 font-semibold text-heading">“{round.title}” Round Consolidated Successfully!</span>
                <span className="text-xs leading-4 text-body-text">Participants Count: {s.participants} employees · Published {round.published}{scope}</span>
              </span>
              <button type="button" className="h-8 cursor-pointer rounded-lg border border-primary bg-white px-3.5 text-xs-plus font-medium text-primary hover:bg-row-hover">View Details</button>
            </div>
          )}
          {i === 0 && !readySeen && (
            <div role="status" className="flex items-center gap-3 rounded-lg border border-success-stroke bg-success-bg px-4 py-2.5 text-xs-plus leading-4.5 font-medium text-success-dark">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success"><Icon name="check" size={11} sw={3} color="var(--color-white)" /></span>
              <span className="flex-1">Results for {round.title} are ready.</span>
              <button type="button" aria-label="Dismiss" onClick={() => setReadySeen(true)} className="flex size-6 cursor-pointer items-center justify-center rounded-md hover:bg-white/60"><Icon name="close" size={13} /></button>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[['Participants', String(s.participants)], ['Average', `${s.avg}%`], ['Median', `${s.median}%`], ['Highest', `${s.high}%`], ['Lowest', `${s.low}%`]].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse gap-0.5 rounded-lg border border-grey-200 px-3 py-2">
                <dd className="text-lg leading-6.5 font-semibold text-heading">{v}</dd>
                <dt className="text-2xs leading-3.5 text-light-text">{k}</dt>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm leading-5 font-semibold text-heading">Performance Bands</span>
              <div role="group" aria-label="Chart" className="flex gap-0.5 rounded-lg border border-grey-200 p-0.5">
                {([['bands', 'Bands'], ['bars', 'Bars'], ['dist', 'Distribution'], ['radar', 'Radar']] as const).map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)} className={`h-7 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors ${view === k ? 'bg-row-hover text-primary' : 'text-light-text hover:text-body-text'}`}>{l}</button>
                ))}
              </div>
            </div>
            {view === 'bands' ? (
              <BandStrip key={`b-${round.id}-${team}`} s={s} />
            ) : view === 'bars' ? (
              <Bars key={`c-${round.id}-${team}`} label={`People per performance band in ${round.title}`} max={Math.max(...s.cats)} items={BANDS.map((b, k) => ({ key: b.key, value: s.cats[k], top: String(s.cats[k]), name: b.label, range: b.range, color: b.color }))} />
            ) : view === 'dist' ? (
              <DistChart key={`d-${round.id}-${team}`} s={s} title={round.title} />
            ) : (
              <Radar key={`r-${round.id}-${team}`} idx={i} team={team} prevShort={prev?.short} />
            )}
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <span className="flex flex-col">
                <span className="text-sm leading-5 font-semibold text-heading">Performance Snapshot</span>
                <span className="text-xs leading-4 text-light-text">Highlights your top performers and identifies employees who need additional support.</span>
              </span>
              <button type="button" aria-label="Open Performance Snapshot" onClick={() => setSnap('top')} className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-grey-200 bg-white text-body-text hover:border-primary-light">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <PeopleList title="Top Performers" people={s.top} tone="good" onSeeAll={() => setSnap('top')} />
              <PeopleList title="Need Attention" people={s.low5} tone="bad" onSeeAll={() => setSnap('low')} />
            </div>
          </div>
          {snap && <SnapshotDrawer s={s} roundTitle={round.title} tab={snap} setTab={setSnap} onClose={() => setSnap(null)} />}
        </>
      ) : null}
    </section>
  )
}

/** Figma "Bands": one stacked bar (best band first) + a two-column legend with people and share. */
function BandStrip({ s }: { s: ResultScope }) {
  const total = s.cats.reduce((a, b) => a + b, 0) || 1
  const order = [...BANDS.map((b, k) => ({ ...b, n: s.cats[k] }))].reverse()
  return (
    <div className="flex flex-col gap-3">
      <div role="img" aria-label={order.map((b) => `${b.label} ${b.n}`).join(', ')} className="flex h-4 w-full gap-0.5 overflow-hidden rounded-full">
        {order.filter((b) => b.n > 0).map((b) => <span key={b.key} className="fill-x h-full" style={{ width: `${(b.n / total) * 100}%`, background: b.color }} title={`${b.label}: ${b.n}`} />)}
      </div>
      <div className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
        {order.map((b) => (
          <div key={b.key} className="flex items-center gap-2 text-xs leading-4">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: b.color }} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-heading">{b.label}</span>
              <span className="text-2xs leading-3.5 text-light-text">{b.range}</span>
            </span>
            <span className="font-semibold text-heading">{b.n}</span>
            <span className="w-9 text-right text-light-text">{Math.round((b.n / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Figma "Radar": competency averages of this round over the previous one. */
function Radar({ idx, team, prevShort }: { idx: number; team: boolean; prevShort?: string }) {
  const { cur, prev } = competencyScores(idx, team)
  const n = COMPETENCIES.length, R = 92, cx = 150, cy = 120
  const pt = (k: number, v: number) => {
    const a = (Math.PI * 2 * k) / n - Math.PI / 2
    return [cx + Math.cos(a) * R * (v / 100), cy + Math.sin(a) * R * (v / 100)]
  }
  const poly = (vals: number[]) => vals.map((v, k) => pt(k, v).map((c) => c.toFixed(1)).join(',')).join(' ')
  return (
    <div className="flex flex-col items-center gap-2">
      <svg role="img" aria-label={`Competency averages: ${COMPETENCIES.map((c, k) => `${c} ${cur[k]}%`).join(', ')}`} viewBox="0 0 300 240" className="h-64 w-full max-w-120 overflow-visible">
        {[25, 50, 75, 100].map((g) => <polygon key={g} points={poly(Array(n).fill(g))} fill="none" stroke="var(--color-grey-200)" />)}
        {COMPETENCIES.map((_, k) => { const [x, y] = pt(k, 100); return <line key={k} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--color-grey-200)" /> })}
        {prev && <polygon points={poly(prev)} fill="none" stroke="var(--color-primary-light)" strokeDasharray="4 3" strokeWidth="1.5" />}
        <polygon className="rd-fill" points={poly(cur)} fill="color-mix(in srgb, var(--color-primary) 18%, transparent)" stroke="var(--color-primary)" strokeWidth="2" />
        {COMPETENCIES.map((c, k) => {
          const [x, y] = pt(k, 122)
          return <text key={c} x={x} y={y} textAnchor={Math.abs(x - cx) < 8 ? 'middle' : x > cx ? 'start' : 'end'} dominantBaseline="middle" fontSize="9" fill="var(--color-body-text)">{c.length > 18 ? c.split(' ')[0] : c} <tspan fontWeight="600" fill="var(--color-primary)">{cur[k]}</tspan></text>
        })}
      </svg>
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs leading-4 text-body-text">
        <span className="flex items-center gap-2"><span className="h-0.5 w-4 rounded bg-primary" />This round</span>
        {prev && <span className="flex items-center gap-2"><span className="h-0 w-4 border-t-2 border-dashed border-primary-light" />{prevShort ?? 'Previous round'}</span>}
      </div>
    </div>
  )
}

/** shadcn-style vertical bars: faint gridlines, no axis lines, rounded tops, value on top, label + range below. */
function Bars({ items, max, label }: { items: { key: string; value: number; top: string; name: string; range: string; color: string }[]; max: number; label: string }) {
  return (
    <div role="img" aria-label={`${label}: ${items.map((i) => `${i.name} ${i.top}`).join(', ')}`} className="flex flex-1 flex-col gap-2">
      <div data-chart className="relative max-h-88 min-h-48 flex-1">
        {[0, 25, 50, 75, 100].map((g) => <span key={g} aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-grey-200" style={{ bottom: `${g}%` }} />)}
        <div className="absolute inset-0 flex items-end gap-3 px-1 sm:gap-4">
          {items.map((it, i) => (
            <div key={it.key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
              <span className="mb-1 text-xs leading-4 font-semibold text-heading">{it.top}</span>
              <span className="grow-y block w-full max-w-20 rounded-t-md" style={{ height: `${Math.max(2, (it.value / max) * 82)}%`, background: it.color, animationDelay: `${i * 70}ms` }} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-3 px-1 sm:gap-4">
        {items.map((it) => (
          <div key={it.key} className="flex min-w-0 flex-1 flex-col items-center text-center">
            <span className="text-2xs leading-3.5 font-medium text-body-text">{it.name}</span>
            <span className="text-3xs leading-3 text-light-text">{it.range}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function PeopleList({ title, people, tone, onSeeAll }: { title: string; people: Person[]; tone: 'good' | 'bad'; onSeeAll: () => void }) {
  const c =
    tone === 'good'
      ? { dot: 'var(--color-success)', fg: 'var(--color-success-dark)', bg: 'var(--color-success-bg)', stroke: 'var(--color-success-stroke)' }
      : { dot: 'var(--color-danger)', fg: 'var(--color-danger-dark)', bg: 'var(--color-danger-bg)', stroke: 'var(--color-danger-stroke)' }
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-xl border p-3.5" style={{ background: c.bg, borderColor: c.stroke }}>
      <div className="flex items-center justify-between gap-2 px-1 pb-1.5">
        <h4 className="flex items-center gap-2 text-sm leading-5 font-semibold text-heading">
          <span className="size-2 rounded-full" style={{ background: c.dot }} />
          {title}
        </h4>
        {people.length > 0 && (
          <button type="button" onClick={onSeeAll} className="inline-flex cursor-pointer items-center gap-1.5 text-xs-plus font-medium text-primary hover:text-primary-dark">
            <Icon name="info" size={14} color="var(--color-light-text)" /> See All ({people.length})
          </button>
        )}
      </div>
      {people.length === 0 ? (
        <p className="px-1 py-3 text-xs-plus leading-4.5 text-light-text">{tone === 'bad' ? 'No participants recorded scores within the low-performance range.' : 'No scores yet.'}</p>
      ) : (
        people.slice(0, 4).map((p, i) => (
          <a key={p.name} href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-card">
            <span className="w-4 shrink-0 text-center text-xs leading-4 text-light-text">{i + 1}</span>
            <span className="rounded-full border-2 border-white"><Avatar name={p.name} size={30} /></span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm leading-5 font-medium text-heading" title={p.name}>{p.name}</span>
              <span className="truncate text-xs leading-4 text-light-text" title={p.job}>{p.job} · {p.evaluators} evaluators</span>
            </span>
            <span className="text-sm leading-5 font-semibold tabular-nums" style={{ color: c.fg }}>{p.score}%</span>
          </a>
        ))
      )}
    </div>
  )
}

/* ---------- Distribution: bars per 5-point range + actual line and dots + expected normal curve (business requirement) ---------- */
function DistChart({ s, title }: { s: ResultScope; title: string }) {
  const bins = scoreBins(s)
  const max = Math.max(...bins.map((b) => Math.max(b.count, b.expected))) * 1.12
  const n = bins.length
  const xAt = (i: number) => ((i + 0.5) / n) * 100
  const yAt = (v: number) => 100 - (v / max) * 100
  const actual = bins.map((b, i) => `${i ? 'L' : 'M'}${xAt(i).toFixed(2)} ${yAt(b.count).toFixed(2)}`).join(' ')
  const curve = Array.from({ length: 61 }, (_, k) => {
    const t = (k / 60) * (n - 1)
    const i = Math.floor(t), f = t - i
    const a = bins[i].expected, b = bins[Math.min(n - 1, i + 1)].expected
    const v = a + (b - a) * (f * f * (3 - 2 * f))
    return `${k ? 'L' : 'M'}${(((t + 0.5) / n) * 100).toFixed(2)} ${yAt(v).toFixed(2)}`
  }).join(' ')
  return (
    <div role="img" aria-label={`Score distribution in ${title}: ${bins.filter((b) => b.count).map((b) => `${b.from}–${b.to}%: ${b.count}`).join(', ')}`} className="flex flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs leading-4 text-body-text">
        <span className="flex items-center gap-2"><span className="relative h-0.5 w-5 rounded bg-primary"><span className="absolute top-1/2 left-1/2 size-1.5 -translate-1/2 rounded-full bg-primary" /></span>Actual distribution</span>
        <span className="flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed border-heading/60" />Normal distribution</span>
      </div>
      <div data-chart className="relative max-h-88 min-h-52 flex-1">
        {[0, 25, 50, 75, 100].map((g) => <span key={g} aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-grey-200" style={{ bottom: `${g}%` }} />)}
        <div className="absolute inset-0 flex items-end gap-1 px-1">
          {bins.map((b, i) => {
            const c = bandOf(b.from).color
            return (
              <div key={b.from} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                {b.count > 0 && <span className="mb-1 text-2xs leading-3.5 font-semibold text-heading">{b.count}</span>}
                <span className="grow-y block w-full rounded-t-sm border-t-2" title={`${b.from}–${b.to}%: ${b.count} people`} style={{ height: `${Math.max(b.count ? 2 : 0, (b.count / max) * 100)}%`, borderColor: c, background: `linear-gradient(to bottom, color-mix(in srgb, ${c} 32%, transparent), color-mix(in srgb, ${c} 8%, transparent))`, animationDelay: `${i * 40}ms` }} />
              </div>
            )
          })}
        </div>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full overflow-visible px-1">
          <path d={curve} fill="none" stroke="var(--color-heading)" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
          <path d={actual} fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 px-1">
          <div className="relative size-full">
            {bins.map((b, i) => <span key={b.from} className="absolute size-2 -translate-1/2 rounded-full border-2 border-card bg-primary" style={{ left: `${xAt(i)}%`, top: `${yAt(b.count)}%` }} />)}
          </div>
        </div>
      </div>
      <div className="flex gap-1 px-1">
        {bins.map((b, i) => <span key={b.from} className="min-w-0 flex-1 text-center text-3xs leading-3 text-light-text">{i % 2 === 0 ? b.from : ''}</span>)}
      </div>
      <p className="text-2xs leading-3.5 text-light-text">Bars show how many people scored in each 5-point range. The dashed line is the expected normal curve.</p>
    </div>
  )
}

/* ---------- Performance Snapshot drawer (See All): Top Performers / Need Attention tabs ---------- */
function SnapshotDrawer({ s, roundTitle, tab, setTab, onClose }: { s: ResultScope; roundTitle: string; tab: 'top' | 'low'; setTab: (t: 'top' | 'low') => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      prev?.focus()
    }
  }, [onClose])
  const tabs = [
    { k: 'top' as const, label: 'Top Performers', people: s.top, tip: `This section displays the top ${s.top.length} scores falling within the configured top performers range (> 75%).` },
    { k: 'low' as const, label: 'Need Attention', people: s.low5, tip: `This section displays the lowest ${Math.max(s.low5.length, 5)} scores falling within the configured Need Attention range (< 55%).` },
  ]
  const cur = tabs.find((t) => t.k === tab)!
  // portal: card wrappers animate with transforms, which would trap a fixed-position drawer inside the card
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-secondary/50" />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="snap-title" className="drawer-in relative flex h-full w-120 max-w-full flex-col bg-card shadow-tooltip outline-none">
        <div className="flex items-start justify-between gap-4 border-b border-grey-200 px-6 pt-6 pb-4">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 id="snap-title" className="text-lg leading-6.5 font-semibold text-heading">Performance Snapshot</h2>
            <p className="text-xs leading-4 text-light-text">{roundTitle}</p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="flex size-9 cursor-pointer items-center justify-center rounded-lg text-light-text hover:bg-grey-light"><Icon name="close" /></button>
        </div>
        <div role="tablist" aria-label="Snapshot lists" className="flex gap-6 border-b border-grey-200 px-6">
          {tabs.map((t) => (
            <button key={t.k} type="button" role="tab" aria-selected={t.k === tab} onClick={() => setTab(t.k)} className={`-mb-px cursor-pointer border-b-2 py-3 text-sm leading-5 font-medium transition-colors ${t.k === tab ? 'border-primary text-primary' : 'border-transparent text-light-text hover:text-body-text'}`}>
              {t.label} ({t.people.length})
            </button>
          ))}
        </div>
        <div role="tabpanel" className="thin-scroll flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-4">
          <p className="px-2 pb-2 text-xs leading-4 text-light-text">{cur.tip}</p>
          {cur.people.length === 0 ? (
            <Empty icon="check" title={cur.k === 'low' ? 'No Critical Attention Needed' : 'No Scores Yet'} text={cur.k === 'low' ? 'Fantastic news! No participants recorded scores within the low-performance range for this round.' : 'Scores appear once the round is consolidated.'} />
          ) : (
            cur.people.map((p, i) => (
              <a key={p.name} href="#" onClick={(e) => e.preventDefault()} className="flex items-center gap-3 rounded-lg p-2.5 transition-colors hover:bg-row-hover">
                <span className="w-5 shrink-0 text-center text-xs leading-4 font-semibold text-light-text">{i + 1}</span>
                <Avatar name={p.name} size={38} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm leading-5 font-medium text-heading" title={p.name}>{p.name}</span>
                  <span className="truncate text-xs leading-4 text-light-text">{p.job} · {p.evaluators} evaluators</span>
                </span>
                <span className="text-sm leading-5 font-semibold tabular-nums" style={{ color: cur.k === 'top' ? 'var(--color-success-dark)' : 'var(--color-danger-dark)' }}>{p.score}%</span>
              </a>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
