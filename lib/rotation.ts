// Rotate the XY plane and project its height with a fixed orthographic camera.
export function enableRotation(el: HTMLElement) {
  const sheet = el.querySelector('#sheet')!
  const logo = el.querySelector('#brand')!
  const glass = el.querySelector('#glass')!
  const shadow = el.querySelector('[data-shadow]')!
  const planes = el.querySelectorAll('[data-plane]')
  const levels = el.querySelectorAll<SVGElement>('[data-height]')
  const hero = el.closest('section')!
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    frame = 0
  let idle = 0,
    last = 0
  const original = [sheet, logo, ...Array.from(planes), ...Array.from(levels)].map((node) => ({
    node,
    transform: node.getAttribute('transform')!,
  }))
  function restore() {
    glass.setAttribute('x1', '0')
    shadow.setAttribute('x', '0')
    original.forEach(({ node, transform }) => node.setAttribute('transform', transform))
  }
  function draw(now: number) {
    const dt = now > last ? now - last : 1000 / 60
    last = now
    const damping = 1 - Math.exp(-dt / (tx || ty ? 115 : 205))
    x += (tx - x) * damping
    y += (ty - y) * damping
    const settled = Math.abs(x - tx) + Math.abs(y - ty) <= 0.002
    if (!tx && !ty && settled) {
      frame = x = y = 0
      restore()
      return
    }
    const angle = -0.646 + x * 0.19,
      tilt = 0.619 + y * 0.13
    const c = Math.cos(angle),
      s = Math.sin(angle),
      k = Math.sin(tilt)
    const m = 'matrix(' + [c, s * k, -s, c * k, 0, 0].join(' ') + ')'
    // Slide the glass highlight and contact shadow slightly as the viewing angle changes.
    glass.setAttribute('x1', String(x * 0.12 - y * 0.06))
    shadow.setAttribute('x', String(x * -3))
    sheet.setAttribute('transform', m)
    logo.setAttribute('transform', m + ' scale(1.2) translate(-127.5 -56)')
    planes.forEach((p) => p.setAttribute('transform', m))
    levels.forEach((p) =>
      p.setAttribute(
        'transform',
        'translate(0 ' + (-Number(p.dataset.height) * Math.cos(tilt)) / 0.815 + ')',
      ),
    )
    frame = settled ? 0 : requestAnimationFrame(draw)
  }
  function wake() {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(draw)
  }
  function leave() {
    clearTimeout(idle)
    tx = ty = 0
    wake()
  }
  function move(e: PointerEvent) {
    if (e.pointerType === 'touch') return
    const b = hero.getBoundingClientRect()
    tx = Math.max(-1, Math.min(1, (2 * (e.clientX - b.left)) / b.width - 1))
    ty = Math.max(-1, Math.min(1, (2 * (e.clientY - b.top)) / b.height - 1))
    clearTimeout(idle)
    idle = window.setTimeout(leave, 750)
    wake()
  }
  window.addEventListener('blur', leave)
  hero.addEventListener('pointercancel', leave)
  hero.addEventListener('pointermove', move)
  hero.addEventListener('pointerleave', leave)
  return () => {
    hero.removeEventListener('pointermove', move)
    hero.removeEventListener('pointerleave', leave)
    cancelAnimationFrame(frame)
    clearTimeout(idle)
    window.removeEventListener('blur', leave)
    hero.removeEventListener('pointercancel', leave)
    restore()
  }
}
