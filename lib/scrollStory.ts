import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// ScrollTrigger only observes the native scroll position. Hover transforms stay on the children.
export function scrollStory(main: HTMLElement) {
  const find = (selector: string) => main.querySelector<HTMLElement>(selector)
  const desktop = matchMedia('(min-width:840px)')
  const timeline = find('.timeline')
  const stages = Array.from(main.querySelectorAll<HTMLElement>('.timeline li'))
  const comparison = find('.compare')
  const context = gsap.context(() => {
    const media = gsap.matchMedia()
    if (comparison) {
      gsap.fromTo(
        comparison,
        { '--join': 0 },
        {
          '--join': 1,
          ease: 'none',
          scrollTrigger: {
            trigger: comparison.querySelector('.venn'),
            start: 'top 94%',
            end: 'center 58%',
            scrub: true,
          },
        },
      )
    }
    if (timeline && stages.length) {
      const paint = (progress: number) => {
        timeline.style.setProperty('--line-fill', String(progress))
        stages.forEach((step, i) => {
          const reached = progress > 0 && i <= progress * (stages.length - 1)
          step.classList.toggle('reached', reached)
        })
      }
      const track = ScrollTrigger.create({
        trigger: timeline,
        start: 'top 97%',
        end: () =>
          desktop.matches
            ? 'top 64%'
            : '+=' + Math.max(1, stages[stages.length - 1].offsetTop - stages[0].offsetTop),
        onUpdate: (self) => paint(self.progress),
        onRefresh: (self) => {
          const length = stages[stages.length - 1].offsetTop - stages[0].offsetTop
          timeline.style.setProperty('--track-length', length + 'px')
          paint(self.progress)
        },
      })
      paint(track.progress)
    }
    media.add('(min-width:840px)', () => {
      const hero = find('.hero')
      if (hero) {
        gsap.to(hero.firstElementChild, {
          y: -24,
          opacity: 0.84,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.25 },
        })
      }
      const grid = find('.bento')
      if (grid)
        gsap.fromTo(
          grid,
          { '--rings': '12px' },
          {
            '--rings': '-12px',
            ease: 'none',
            scrollTrigger: { trigger: grid, start: 'top bottom', end: 'bottom top', scrub: 0.3 },
          },
        )
      const lattice = find('.lattice')
      if (lattice)
        gsap.fromTo(
          lattice,
          { yPercent: 7, rotationX: 62, rotationZ: -31 },
          {
            yPercent: -6,
            rotationX: 56,
            rotationZ: -23,
            ease: 'none',
            scrollTrigger: {
              trigger: '.invitation',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.4,
            },
          },
        )
      main
        .querySelectorAll<HTMLElement>(
          '.solutions li:nth-child(odd) .concept-frame,.service:nth-child(even) .service-symbol',
        )
        .forEach((art) => {
          const distance = art.classList.contains('service-symbol') ? 3 : 9
          gsap.fromTo(
            art,
            { y: distance },
            {
              y: -distance,
              ease: 'none',
              scrollTrigger: {
                trigger: art.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.3,
              },
            },
          )
        })
    })
    return () => media.revert()
  }, main)
  const resize = new ResizeObserver(() => ScrollTrigger.refresh())
  resize.observe(main)
  return () => {
    resize.disconnect()
    context.revert()
    timeline?.style.removeProperty('--line-fill')
    timeline?.style.removeProperty('--track-length')
    stages.forEach((step) => step.classList.remove('reached'))
  }
}
