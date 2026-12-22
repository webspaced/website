// Keep server-rendered content visible until an element leaves the viewport.
// Individual translate/scale properties leave hover and parallax transforms alone.
export function entrances(main: HTMLElement) {
  const groups = [
    'section:not(.hero) h1, section:not(.hero,.invitation) h2, .invitation h2 span',
    'section:not(.hero) h2 + p,section:not(.hero) h1 + p,.invitation .btn',
    '.service,.model,.solutions li,.bento article,.benefits li,.values li,#faq details',
    '.compare,.values-art,.fields',
  ]
  const nodes = main.querySelectorAll<HTMLElement>(groups.join(','))
  let previous = window.scrollY
  const observer = new IntersectionObserver(
    (entries) => {
      const up = window.scrollY < previous
      previous = window.scrollY
      const counts = new Map<Element, number>()
      for (const entry of up ? entries.reverse() : entries) {
        const node = entry.target as HTMLElement
        if (!entry.isIntersecting) {
          node.dataset.reveal = entry.boundingClientRect.bottom <= 80 ? 'above' : 'below'
          continue
        }
        const parent = node.parentElement!
        const order = counts.get(parent) ?? 0
        counts.set(parent, order + 1)
        node.style.setProperty('--delay', Math.min(order, 3) * 0.085 + 's')
        node.dataset.reveal = 'inside'
      }
    },
    { rootMargin: '-64px 0px -12px' },
  )
  nodes.forEach((node) => observer.observe(node))
  return () => {
    observer.disconnect()
    nodes.forEach((node) => {
      delete node.dataset.reveal
      node.style.removeProperty('--delay')
    })
  }
}
