import { createContext, useContext, useEffect, useLayoutEffect } from 'react'

/** useLayoutEffect in the browser, useEffect on the server (no SSR warning). */
export const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

export interface FieldEntry {
  /** The wrapper element rendered by GuideField. */
  el: HTMLElement | null
  /** App-supplied error: a string is invalid, null is valid, undefined defers to native validity. */
  error: string | null | undefined
  /** Overrides whether the field counts as required. */
  required: boolean | undefined
  /** Name used in announcements; falls back to the control's label. */
  label: string | undefined
}

export interface FieldStatus {
  control: Control | null
  invalid: boolean
  message: string
  required: boolean
  label: string
}

export interface GuideContextValue {
  register: (id: string, entry: FieldEntry) => () => void
  registerSubmit: (el: HTMLButtonElement | null) => void
  /** True once the person has pressed Submit; messages and states show from then on. */
  attempted: boolean
  /** The field the light currently points at. */
  target: string | null
  /** Bumps on every input or change in the form, so fields re-read validity. */
  tick: number
  /** Fields passing, and fields counted: every required field plus any optional field that currently fails. */
  passing: number
  total: number
  done: boolean
  /** Re-read validity, for when a field's `error` prop changes. */
  notify: () => void
}

export const GuideContext = createContext<GuideContextValue | null>(null)

export function useGuide(component: string): GuideContextValue {
  const ctx = useContext(GuideContext)
  if (!ctx) throw new Error(`<${component}> must be rendered inside <GuideLight>.`)
  return ctx
}

export function findControl(el: HTMLElement | null): Control | null {
  return el ? (el.querySelector('input:not([type="hidden"]), select, textarea') as Control | null) : null
}

function labelOf(control: Control | null): string {
  if (!control) return ''
  const aria = control.getAttribute('aria-label')
  if (aria) return aria
  const byId = control.getAttribute('aria-labelledby')
  if (byId) {
    const text = byId
      .split(/\s+/)
      .map((id) => control.ownerDocument.getElementById(id)?.textContent ?? '')
      .join(' ')
      .trim()
    if (text) return text
  }
  const label = control.labels?.[0]?.textContent?.trim()
  return label || control.name || ''
}

export function readStatus(entry: FieldEntry): FieldStatus {
  const control = findControl(entry.el)
  let invalid: boolean
  let message: string
  if (typeof entry.error === 'string') {
    // Any string fails, even an empty one; the person still gets a cue.
    invalid = true
    message = entry.error.trim() || 'Check this field.'
  } else if (entry.error === null) {
    invalid = false
    message = ''
  } else if (control && control.willValidate) {
    invalid = !control.validity.valid
    message = invalid ? control.validationMessage : ''
  } else {
    invalid = false
    message = ''
  }
  const required =
    entry.required ?? (!!control && (control.required || control.getAttribute('aria-required') === 'true'))
  return { control, invalid, message, required, label: entry.label ?? labelOf(control) }
}
