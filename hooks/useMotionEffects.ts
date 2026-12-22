import { useEffect } from 'react'
import { entrances } from '@/lib/entrances'

export function useMotionEffects(path: string) {
  useEffect(() => {
    const main = document.querySelector('main')
    if (!main) return
    const root = document.documentElement
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = matchMedia('(min-width:840px) and (pointer:fine)')
    const scene = main.querySelector<HTMLElement>('.architecture')
    let version = 0,
      frame = 0
    let stopStory: (() => void) | undefined,
      stopRotation: (() => void) | undefined,
      stopEntrances: (() => void) | undefined
    function update() {
      frame = 0
      const max = root.scrollHeight - root.clientHeight
      root.style.setProperty(
        '--read',
        String(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0),
      )
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    function reset() {
      version++
      stopRotation?.()
      stopStory?.()
      stopEntrances?.()
      stopRotation = stopStory = stopEntrances = undefined
    }
    const setup = () => {
      reset()
      const current = version
      if (still.matches || root.classList.contains('motion-paused')) return
      stopEntrances = entrances(main)
      if (scene) {
        void import('@/lib/scrollStory')
          .then(({ scrollStory }) => {
            if (version === current) stopStory = scrollStory(main)
          })
          .catch(() => {
            /* Native layout remains usable if the optional chunk is unavailable. */
          })
        if (pointer.matches)
          void import('@/lib/rotation')
            .then(({ enableRotation }) => {
              if (version === current) stopRotation = enableRotation(scene)
            })
            .catch(() => {
              /* Keep the static projection. */
            })
      }
    }
    setup()
    schedule()
    window.addEventListener('motionchange', setup)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    pointer.addEventListener('change', setup)
    still.addEventListener('change', setup)
    return () => {
      reset()
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('motionchange', setup)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      pointer.removeEventListener('change', setup)
      still.removeEventListener('change', setup)
    }
  }, [path])
}
