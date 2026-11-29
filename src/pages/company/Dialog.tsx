import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../dashboard/shared'

/** Ensido DS "Popups" (Figma Remind / End / Cancel / Welcome): close ×, calendar icon in a lavender circle, centred
    title and text, Cancel + primary button. `form` = DS "Simple Add Popup" (Edit Deadline): title left, fields, buttons right. */
export function Dialog({ title, children, confirm, cancel = 'Cancel', onConfirm, onClose, disabled, form }: { title: string; children: ReactNode; confirm: string; cancel?: string; onConfirm: () => void; onClose: () => void; disabled?: boolean; form?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('input, button[data-confirm]')?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('keydown', key)
      prev?.focus()
    }
  }, [onClose])
  const close = <button type="button" aria-label="Close" onClick={onClose} className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-heading hover:bg-grey-light"><Icon name="close" size={18} /></button>
  const buttons = (
    <div className={`flex gap-3 ${form ? 'justify-end' : 'justify-center'}`}>
      <button type="button" onClick={onClose} className="h-10 cursor-pointer rounded-lg border border-heading bg-white px-4 text-sm font-medium text-heading transition-colors hover:bg-grey-light">{cancel}</button>
      <button type="button" data-confirm onClick={onConfirm} disabled={disabled} className="h-10 cursor-pointer rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50">{confirm}</button>
    </div>
  )
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-secondary/50" />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="dlg-title" className={`menu-in relative flex w-120 max-w-full flex-col rounded-xl bg-card shadow-tooltip ${form ? 'gap-5 p-6' : 'items-center gap-3 px-8 pt-5 pb-7 text-center'}`}>
        {form ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <h2 id="dlg-title" className="text-lg leading-6.5 font-semibold text-heading">{title}</h2>
              {close}
            </div>
            <div className="text-sm leading-5 text-body-text">{children}</div>
            {buttons}
          </>
        ) : (
          <>
            <div className="absolute top-4 right-4">{close}</div>
            <span className="mt-3 flex size-14 items-center justify-center rounded-full bg-row-hover">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary-lighter">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M8 3v4M16 3v4M3.5 10h17M9 14.5l2 2 4-4" /></svg>
              </span>
            </span>
            <h2 id="dlg-title" className="text-base leading-6 font-semibold text-heading">{title}</h2>
            <div className="max-w-95 text-sm leading-5 text-light-text">{children}</div>
            <div className="mt-2">{buttons}</div>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}

export function Toast({ text }: { text: string | null }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4">
      {text && (
        <span className="menu-in flex items-center gap-2.5 rounded-lg bg-secondary px-4 py-3 text-sm leading-5 text-white shadow-tooltip">
          <Icon name="check" size={16} color="var(--color-success)" sw={2.6} />
          {text}
        </span>
      )}
    </div>
  )
}
