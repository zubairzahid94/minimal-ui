import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import './styles.css'

interface Tile {
  id: string
  name: string
  h1: number
  h2: number
}

const makeTiles = (): Tile[] =>
  Array.from({ length: 24 }, (_, i) => ({
    id: `t${i}`,
    name: `IMG_${2041 + i}`,
    h1: (i * 47 + 20) % 360,
    h2: (i * 47 + 80) % 360,
  }))

const HOLD_MS = 350
const EDGE = 44 // auto-scroll zone, px
const DRAG_START = 4

type Drag =
  | { kind: 'box'; id: number; x0: number; y0: number; base: Set<string>; moved: boolean; x: number; y: number }
  | { kind: 'hold'; id: number; tile: string; x0: number; y0: number; timer: number }
  | { kind: 'paint'; id: number; add: boolean; x: number; y: number }

export default function LassoSelect() {
  const [tiles, setTiles] = useState<Tile[]>(makeTiles)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null)
  const [lifted, setLifted] = useState<string | null>(null)
  const [leaving, setLeaving] = useState<Set<string>>(new Set())
  const [undo, setUndo] = useState<{ tiles: Tile[]; count: number } | null>(null)
  const [focusId, setFocusId] = useState('t0')
  const [message, setMessage] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const drag = useRef<Drag | null>(null)
  const raf = useRef(0)
  const anchor = useRef<string | null>(null)
  const suppressClick = useRef(false)
  const selectedRef = useRef(selected)
  selectedRef.current = selected
  const undoTimer = useRef(0)

  const selecting = selected.size > 0

  const announceCount = (s: Set<string>) => setMessage(s.size ? `${s.size} selected` : 'Selection cleared')

  // Content-space point (includes scroll), for the box.
  const contentPoint = (clientX: number, clientY: number) => {
    const r = innerRef.current!.getBoundingClientRect()
    return { x: clientX - r.left, y: clientY - r.top }
  }

  const tilesInBox = (x0: number, y0: number, x1: number, y1: number) => {
    const l = Math.min(x0, x1)
    const t = Math.min(y0, y1)
    const r = Math.max(x0, x1)
    const b = Math.max(y0, y1)
    const hit: string[] = []
    for (const tile of tiles) {
      const el = tileRefs.current[tile.id]
      if (!el) continue
      const tl = el.offsetLeft
      const tt = el.offsetTop
      if (tl < r && tl + el.offsetWidth > l && tt < b && tt + el.offsetHeight > t) hit.push(tile.id)
    }
    return hit
  }

  const applyBox = (d: Extract<Drag, { kind: 'box' }>) => {
    const p = contentPoint(d.x, d.y)
    setBox({ x: Math.min(d.x0, p.x), y: Math.min(d.y0, p.y), w: Math.abs(p.x - d.x0), h: Math.abs(p.y - d.y0) })
    const next = new Set(d.base)
    tilesInBox(d.x0, d.y0, p.x, p.y).forEach((id) => next.add(id))
    setSelected(next)
  }

  const applyPaint = (d: Extract<Drag, { kind: 'paint' }>) => {
    const el = document.elementFromPoint(d.x, d.y)?.closest<HTMLElement>('[data-tile]')
    const id = el?.dataset.tile
    if (!id) return
    setSelected((s) => {
      if (s.has(id) === d.add) return s
      const next = new Set(s)
      if (d.add) next.add(id)
      else next.delete(id)
      return next
    })
  }

  // Auto-scroll while the pointer sits near the top or bottom edge.
  const autoScroll = () => {
    cancelAnimationFrame(raf.current)
    const step = () => {
      const d = drag.current
      const sc = scrollRef.current
      if (!d || d.kind === 'hold' || !sc) return
      const r = sc.getBoundingClientRect()
      const dy = d.y < r.top + EDGE ? -(r.top + EDGE - d.y) : d.y > r.bottom - EDGE ? d.y - (r.bottom - EDGE) : 0
      if (dy) {
        sc.scrollTop += dy * 0.35
        if (d.kind === 'box') applyBox(d)
        else applyPaint(d)
      }
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }

  // Block page scroll while painting with a finger. React's touch handlers
  // are passive, so this listener is added by hand.
  useEffect(() => {
    const sc = scrollRef.current
    if (!sc) return
    const onTouchMove = (e: TouchEvent) => {
      if (drag.current?.kind === 'paint') e.preventDefault()
    }
    sc.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => sc.removeEventListener('touchmove', onTouchMove)
  }, [])

  // Escape clears even when nothing in the grid has focus (after a mouse box).
  useEffect(() => {
    if (!selecting) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        setSelected(new Set())
        setMessage('Selection cleared')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selecting])

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      window.clearTimeout(undoTimer.current)
    },
    [],
  )

  // A drag ends with a click on whatever was under the pointer; swallow that
  // one click only. A moved touch sends no click, so the flag clears itself.
  const swallowNextClick = () => {
    suppressClick.current = true
    window.setTimeout(() => (suppressClick.current = false), 0)
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current || e.button > 0) return
    const tileEl = (e.target as HTMLElement).closest<HTMLElement>('[data-tile]')
    if (e.pointerType === 'mouse') {
      const p = contentPoint(e.clientX, e.clientY)
      const additive = e.shiftKey || e.metaKey || e.ctrlKey
      drag.current = { kind: 'box', id: e.pointerId, x0: p.x, y0: p.y, base: additive ? new Set(selectedRef.current) : new Set(), moved: false, x: e.clientX, y: e.clientY }
      return
    }
    if (!tileEl) return
    const tile = tileEl.dataset.tile!
    const timer = window.setTimeout(() => {
      // Held: lift the tile and start painting a selection.
      const add = !selectedRef.current.has(tile)
      drag.current = { kind: 'paint', id: e.pointerId, add, x: e.clientX, y: e.clientY }
      try {
        scrollRef.current?.setPointerCapture(e.pointerId)
      } catch {
        /* the pointer may already be gone */
      }
      setLifted(tile)
      window.setTimeout(() => setLifted(null), 220)
      navigator.vibrate?.(8)
      setSelected((s) => {
        const next = new Set(s)
        if (add) next.add(tile)
        else next.delete(tile)
        return next
      })
      autoScroll()
    }, HOLD_MS)
    drag.current = { kind: 'hold', id: e.pointerId, tile, x0: e.clientX, y0: e.clientY, timer }
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    if (d.kind === 'hold') {
      // Moved before the hold landed: it is a scroll, let it be.
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) {
        window.clearTimeout(d.timer)
        drag.current = null
      }
      return
    }
    d.x = e.clientX
    d.y = e.clientY
    if (d.kind === 'box') {
      const p = contentPoint(e.clientX, e.clientY)
      if (!d.moved && Math.hypot(p.x - d.x0, p.y - d.y0) < DRAG_START) return
      if (!d.moved) {
        d.moved = true
        scrollRef.current?.setPointerCapture(e.pointerId)
        autoScroll()
      }
      applyBox(d)
    } else applyPaint(d)
  }

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    cancelAnimationFrame(raf.current)
    if (d.kind === 'hold') {
      window.clearTimeout(d.timer)
      return
    }
    if (d.kind === 'box') {
      setBox(null)
      if (d.moved) {
        swallowNextClick()
        announceCount(selectedRef.current)
      }
      return
    }
    swallowNextClick()
    announceCount(selectedRef.current)
  }

  const toggle = (id: string, range: boolean) => {
    setSelected((s) => {
      const next = new Set(s)
      if (range && anchor.current) {
        const ids = tiles.map((t) => t.id)
        const [a, b] = [ids.indexOf(anchor.current), ids.indexOf(id)].sort((x, y) => x - y)
        ids.slice(a, b + 1).forEach((x) => next.add(x))
      } else if (next.has(id)) next.delete(id)
      else next.add(id)
      announceCount(next)
      return next
    })
    if (!range) anchor.current = id
  }

  const onTileClick = (id: string, e: MouseEvent) => {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    // Touch with nothing selected yet: say how to start, do not select by accident.
    if (!selecting && (e.nativeEvent as globalThis.PointerEvent).pointerType === 'touch') {
      setMessage('Press and hold a photo to start selecting')
      return
    }
    toggle(id, e.shiftKey)
  }

  const clear = () => {
    setSelected(new Set())
    setMessage('Selection cleared')
  }

  const remove = () => {
    const ids = new Set(selected)
    const before = tiles
    setLeaving(ids)
    window.setTimeout(() => {
      setTiles((t) => t.filter((x) => !ids.has(x.id)))
      setLeaving(new Set())
      setSelected(new Set())
      setUndo({ tiles: before, count: ids.size })
      setMessage(`Deleted ${ids.size} photo${ids.size === 1 ? '' : 's'}`)
      window.clearTimeout(undoTimer.current)
      undoTimer.current = window.setTimeout(() => setUndo(null), 6000)
    }, 200)
  }

  const restore = () => {
    if (!undo) return
    setTiles(undo.tiles)
    setMessage(`Restored ${undo.count}`)
    setUndo(null)
  }

  // Keyboard: arrows move focus (Shift extends), Space toggles, Escape
  // clears, Ctrl or Cmd+A selects all, Delete removes.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const ids = tiles.map((t) => t.id)
    const i = ids.indexOf(focusId)
    const first = tileRefs.current[ids[0]]
    const cols = Math.max(1, Math.round((innerRef.current?.clientWidth ?? 1) / ((first?.offsetWidth ?? 1) + 8)))
    const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]
    if (move !== undefined) {
      e.preventDefault()
      const j = Math.min(ids.length - 1, Math.max(0, i + move))
      setFocusId(ids[j])
      tileRefs.current[ids[j]]?.focus()
      if (e.shiftKey) {
        if (!anchor.current) anchor.current = ids[i]
        toggle(ids[j], true)
      }
      return
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
      e.preventDefault()
      const all = new Set(ids)
      setSelected(all)
      announceCount(all)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      clear()
    }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && selecting) remove()
  }

  return (
    <div className="ls">
      <div className="ls-card">
        <header className="ls-head">
          <div>
            <p className="ls-eyebrow">Library</p>
            <h2 className="ls-title">Spring shoot</h2>
          </div>
          <span className="ls-count">{tiles.length} photos</span>
        </header>

        <div
          ref={scrollRef}
          className={`ls-scroll${selecting ? ' is-selecting' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div ref={innerRef} className="ls-grid" role="group" aria-label="Photos">
            {tiles.map((t) => {
              const on = selected.has(t.id)
              return (
                <button
                  key={t.id}
                  type="button"
                  data-tile={t.id}
                  ref={(el) => {
                    tileRefs.current[t.id] = el
                  }}
                  className={`ls-tile${on ? ' is-on' : ''}${lifted === t.id ? ' is-lifted' : ''}${leaving.has(t.id) ? ' is-leaving' : ''}`}
                  aria-pressed={on}
                  aria-label={t.name}
                  tabIndex={t.id === focusId ? 0 : -1}
                  onFocus={() => setFocusId(t.id)}
                  onClick={(e) => onTileClick(t.id, e)}
                  style={{ '--h1': t.h1, '--h2': t.h2 } as CSSProperties}
                >
                  <span className="ls-photo" aria-hidden="true" />
                  <span className="ls-name" aria-hidden="true">
                    {t.name}
                  </span>
                  <span className="ls-check" aria-hidden="true">
                    <svg viewBox="0 0 16 16">
                      <path d="M4.5 8.4l2.3 2.3 4.7-5" />
                    </svg>
                  </span>
                </button>
              )
            })}
            {box && (
              <span
                className="ls-box"
                aria-hidden="true"
                style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.w, height: box.h }}
              />
            )}
          </div>
        </div>

        <div className={`ls-bar${selecting || undo ? ' is-shown' : ''}`}>
          {undo && !selecting ? (
            <>
              <span className="ls-bar-text">
                Deleted {undo.count} photo{undo.count === 1 ? '' : 's'}
              </span>
              <button type="button" className="ls-btn" onClick={restore}>
                Undo
              </button>
            </>
          ) : (
            <>
              <span className="ls-bar-text">{selected.size} selected</span>
              <button type="button" className="ls-btn" onClick={clear} disabled={!selecting}>
                Clear
              </button>
              <button type="button" className="ls-btn ls-btn-danger" onClick={remove} disabled={!selecting}>
                Delete
              </button>
            </>
          )}
        </div>
      </div>
      <p className="ls-hint">
        On a phone: press and hold a photo until it lifts, then slide to paint a selection; hold near the edge to scroll.
        With a mouse: drag a box. Keys: arrows, Shift, Space, Ctrl or Cmd+A, Escape, Delete.
      </p>

      <div role="status" className="ls-sr">
        {message}
      </div>
    </div>
  )
}
