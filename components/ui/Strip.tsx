'use client'
import { useState, useEffect } from 'react'
import { Pause, Play } from 'lucide-react'
import { tech } from '@/data/site'
export function Strip() {
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('motion-paused', paused)
    window.dispatchEvent(new Event('motionchange'))
    return () => root.classList.remove('motion-paused')
  }, [paused])
  return (
    <div className={'strip ' + (paused ? 'paused' : '')} aria-label="Technologies">
      <div className="track-window">
        <div className="ticker">
          {[0, 1].map((n) => (
            <ul key={n} aria-hidden={n === 1}>
              {tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-label={paused ? 'Resume motion' : 'Pause motion'}
        onClick={() => {
          setPaused(!paused)
        }}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </div>
  )
}
