import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon, type PATHS } from '../pages/dashboard/shared'

export type ThemePref = 'light' | 'dark' | 'system'

type TopBarProps = {
  /** Opens the navigation drawer (below the lg breakpoint the sidebar is off-canvas). */
  onMenu?: () => void
  /** Signed-in user. */
  user: { name: string; role: string; avatar?: string }
  theme: ThemePref
  setTheme: (t: ThemePref) => void
  /** Company Dashboard (Figma 30702/30704): the bell opens the notifications drawer and the avatar menu has the profile links */
  company?: boolean
}

export function TopBar({ onMenu, user, theme, setTheme, company }: TopBarProps) {
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState(false)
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

  return (
    <header className="sticky top-0 z-30 flex h-14 border-b border-border bg-white lg:bg-side-menu">
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3 bg-white px-4 sm:px-6 lg:rounded-tl-2xl">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <button type="button" onClick={onMenu} aria-label="Open menu" className="-m-2 shrink-0 cursor-pointer p-2 lg:pointer-events-none">
            <img src="/assets/hamburger.svg" alt="" width={24} height={24} className="dark-invert" />
          </button>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
          {company ? (
            <button type="button" aria-label="Notifications" onClick={() => setNotes(true)} className="cursor-pointer rounded-lg"><img src="/assets/notification.svg" alt="" width={44} height={44} className="dark-invert" /></button>
          ) : (
            <img src="/assets/notification.svg" alt="Notifications" width={44} height={44} className="dark-invert" />
          )}
          {notes && <NotificationsDrawer onClose={() => setNotes(false)} />}
          <div ref={ref} className="relative">
            <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label="User menu" onClick={() => setOpen(!open)} className="flex cursor-pointer items-center gap-2 rounded-lg">
              <span className="hidden text-right whitespace-nowrap md:block">
                <span className="block text-sm leading-5 text-body-text">{user.name}</span>
                <span className="block text-xs leading-4.5 text-light-text">{user.role}</span>
              </span>
              {user.avatar ? (
                <img className="size-10 shrink-0 rounded-lg object-cover" src={user.avatar} alt="" width={40} height={40} />
              ) : (
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-lighter text-sm font-semibold text-primary-dark">
                  {user.name.split(' ').map((p) => p[0]).join('').slice(0, 2)}
                </span>
              )}
              <img className={`dark-invert hidden transition-transform sm:block ${open ? 'rotate-180' : ''}`} src="/assets/chevron-down.svg" alt="" width={24} height={24} />
            </button>
            {open && (
              <div role="menu" className="menu-in absolute top-[calc(100%+8px)] right-0 flex w-60 flex-col gap-2 rounded-lg border border-grey-200 bg-card p-3 shadow-tooltip">
                {company && ['View Profile', 'Edit Profile', 'Change Password'].map((l) => <button key={l} type="button" role="menuitem" className="-mx-1 cursor-pointer rounded-md px-1 py-1.5 text-left text-sm leading-5 text-heading hover:bg-row-hover">{l}</button>)}
                {company && <span className="h-px bg-grey-200" />}
                <span className="text-xs leading-4 font-medium text-light-text">{company ? 'Appearance' : 'Theme'}</span>
                <div role="group" aria-label="Theme" className="flex gap-0.5 rounded-lg bg-grey-150 p-0.5">
                  {(['light', 'dark', 'system'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="menuitemradio"
                      aria-checked={theme === t}
                      onClick={() => setTheme(t)}
                      className={`h-8 flex-1 cursor-pointer rounded-md text-sm font-medium capitalize transition-colors ${theme === t ? 'bg-card text-primary shadow-card' : 'text-light-text hover:text-body-text'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {company && <span className="h-px bg-grey-200" />}
                {company && <button type="button" role="menuitem" className="-mx-1 cursor-pointer rounded-md px-1 py-1.5 text-left text-sm leading-5 text-danger hover:bg-danger-bg">Sign Out</button>}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

/* ---------- Notifications drawer (Figma "Notifications" / "Notifications — Unread") ---------- */
type Note = { id: string; icon: keyof typeof PATHS; tone: string; title: string; text: string; when: string; unread?: boolean }
const NOTES: Note[] = [
  { id: 'n1', icon: 'clip', tone: 'var(--color-danger)', title: 'Q3 2026 Performance Review closes in 3 days', text: '457 forms are still pending across 142 participants.', when: '2 hours ago', unread: true },
  { id: 'n2', icon: 'chart', tone: 'var(--color-danger)', title: 'Engineering 360 Feedback is ready to consolidate', text: 'The round ended on 20 Nov. Consolidate it to publish results.', when: 'Yesterday', unread: true },
  { id: 'n3', icon: 'people', tone: 'var(--color-body-text)', title: '3 new employees joined this week', text: 'Dina Essam, Amr Magdy and Reem Hany accepted their invitations.', when: '3 days ago' },
  { id: 'n4', icon: 'chart', tone: 'var(--color-danger)', title: 'H1 2026 Performance Review was consolidated', text: 'Results are ready to review and share.', when: '12 Nov' },
]
function NotificationsDrawer({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const [read, setRead] = useState<Record<string, boolean>>({})
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])
  const unread = NOTES.filter((n) => n.unread && !read[n.id])
  const list = tab === 'all' ? NOTES : unread
  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-secondary/25" />
      <div role="dialog" aria-modal="true" aria-labelledby="notes-title" className="drawer-in relative flex h-full w-110 max-w-full flex-col bg-card shadow-tooltip">
        <div className="flex items-center justify-between gap-3 px-6 pt-5 pb-3">
          <h2 id="notes-title" className="text-lg leading-6.5 font-semibold text-heading">Notifications</h2>
          <span className="flex items-center gap-2">
            <button type="button" onClick={() => setRead(Object.fromEntries(NOTES.map((n) => [n.id, true])))} className="cursor-pointer text-sm leading-5 font-medium text-primary hover:text-primary-dark">Mark All As Read</button>
            <button type="button" aria-label="Close" onClick={onClose} className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-heading hover:bg-grey-light"><Icon name="close" size={16} /></button>
          </span>
        </div>
        <div role="tablist" className="flex gap-6 border-b border-grey-200 px-6">
          {([['all', 'All'], ['unread', `Unread (${unread.length})`]] as const).map(([k, l]) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`-mb-px cursor-pointer border-b-2 py-2.5 text-sm leading-5 font-medium ${tab === k ? 'border-primary text-primary' : 'border-transparent text-light-text hover:text-body-text'}`}>{l}</button>
          ))}
        </div>
        <div className="thin-scroll flex flex-1 flex-col overflow-y-auto">
          {list.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm leading-5 text-light-text">You have no unread notifications.</p>
          ) : (
            list.map((n) => {
              const u = n.unread && !read[n.id]
              return (
                <button key={n.id} type="button" onClick={() => setRead({ ...read, [n.id]: true })} className={`flex cursor-pointer items-start gap-3 border-b border-grey-200 px-6 py-3.5 text-left transition-colors hover:bg-grey-light ${u ? 'bg-row-hover' : 'bg-card'}`}>
                  <Icon name={n.icon} size={16} color={n.tone} className="mt-0.5 shrink-0" />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm leading-5 font-semibold text-heading">{n.title}</span>
                    <span className="text-xs-plus leading-4.5 text-body-text">{n.text}</span>
                    <span className="text-2xs leading-3.5 text-light-text">{n.when}</span>
                  </span>
                  {u && <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />}
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
