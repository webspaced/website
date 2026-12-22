'use client'
import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { comparison, way } from '@/data/site'
import { Check, Minus } from 'lucide-react'

export function Compare() {
  const [choice, setChoice] = useState(1)
  const reduced = useReducedMotion()
  const Icon = choice ? Check : Minus
  return (
    <div className="compare">
      <div className="switches" role="group" aria-label="Compare ways of working">
        {comparison.map(([name], i) => (
          <button key={name} aria-pressed={i === choice} type="button" onClick={() => setChoice(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className={'venn ' + (choice ? 'joined' : 'apart')} aria-hidden="true">
        <span>{way.client}</span>
        <span>{choice ? way.us : 'Agency'}</span>
        <i />
      </div>
      <div aria-live="polite">
        <motion.ul
          key={choice}
          initial={reduced ? false : { opacity: 0.8, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {comparison[choice].slice(1).map((t) => (
            <li key={t}>
              <Icon />
              {t}
            </li>
          ))}
        </motion.ul>
      </div>
    </div>
  )
}
