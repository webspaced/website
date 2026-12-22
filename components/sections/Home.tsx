import Link from 'next/link'
import {
  ArrowDown,
  ArrowUpRight,
  Globe,
  Smartphone,
  Workflow,
  Blocks,
  Plus,
  Clock3,
  MessagesSquare,
  Handshake,
  Layers,
  Users,
  ShieldCheck,
  Search,
  Gauge,
  Server,
  Cpu,
} from 'lucide-react'
import {
  hero,
  way,
  services,
  models,
  steps,
  solutions,
  reasons,
  faq,
  story,
  copy,
  benefits,
  campaign,
} from '@/data/site'
import { Architecture } from '@/components/ui/Architecture'
import { Strip } from '@/components/ui/Strip'
import { Compare } from '@/components/ui/Compare'
import { Concept } from '@/components/ui/Concept'
export function Hero() {
  return (
    <>
      <div className="sky">
        <section id="home" className="wrap hero">
          <div>
            <small>{hero.label}</small>
            <h1>
              {hero.title[0]} <span>{hero.title[1]}</span>
            </h1>
            <p>{hero.intro}</p>
            <div className="actions">
              <a className="btn" href="#contact">
                {hero.start}
                <ArrowUpRight />
              </a>
              <a className="textLink" href="#approach">
                {hero.see}
                <ArrowDown />
              </a>
            </div>
            <div className="status">{campaign.status}</div>
          </div>
          <Architecture />
        </section>
      </div>
      <Strip />
    </>
  )
}
export function Approach() {
  return (
    <section id="approach" className="wash">
      <div className="wrap pad split">
        <div>
          <small>{way.label}</small>
          <h2>
            {way.title[0]}
            <br />
            {way.title[1]}
          </h2>
          <p>{way.body}</p>
          <ul className="benefits">
            {benefits.map((b, i) => {
              const Icon = [Clock3, MessagesSquare, Handshake, Layers][i]
              return (
                <li key={b}>
                  <Icon />
                  {b}
                </li>
              )
            })}
          </ul>
        </div>
        <Compare />
      </div>
    </section>
  )
}
export function Services() {
  return (
    <section id="services" className="pad wrap">
      <small>{copy.serviceLabel}</small>
      <h2>{copy.services}</h2>
      <div className="rows">
        {services.map((s, i) => {
          const Icon = [Globe, Smartphone, Workflow, Blocks][i]
          return (
            <Link key={s.slug} className="service" href={'/services/' + s.slug}>
              <span>0{i + 1}</span>
              <i className="service-symbol" aria-hidden="true">
                <Icon />
              </i>
              <h3>{s.title}</h3>
              <div className="capabilities">
                <p>{s.body}</p>
                <ul>
                  {s.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <b>{copy.more}</b>
              <ArrowUpRight />
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export function Models() {
  return (
    <section className="wash">
      <div className="wrap pad">
        <small>{campaign.label}</small>
        <h2>{copy.models}</h2>
        <div className="models">
          {models.map(([title, body], i) => (
            <article className="model" key={title}>
              <div className={'module form' + i} aria-hidden>
                {[0, 1, 2].map((n) => (
                  <i key={n} />
                ))}
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
export function Details() {
  return (
    <>
      <Models />
      <section id="process" className="wrap pad">
        <small>{copy.processLabel}</small>
        <h2>{copy.process}</h2>
        <ol className="timeline">
          {steps.map(([title, body], i) => (
            <li key={title}>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wash" id="solutions">
        <div className="wrap pad">
          <small>{campaign.concepts}</small>
          <h2>{copy.solutions}</h2>
          <ul className="solutions">
            {solutions.map((s, i) => (
              <li key={s}>
                <span className="concept-frame">
                  <Concept index={i} />
                </span>
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="night why">
        <div className="wrap pad">
          <small>{copy.whyLabel}</small>
          <h2>
            {copy.why[0]}
            <br />
            {copy.why[1]}
          </h2>
          <div className="bento">
            {reasons.map(([title, body], i) => {
              const Icon = [Users, Gauge, ShieldCheck, Search, Smartphone, Server, Cpu][i]
              return (
                <article key={title}>
                  <Icon />
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
export function About({ page = false }) {
  const Heading = page ? 'h1' : 'h2'
  return (
    <section id="about" className="wrap pad split">
      <div>
        <small>{copy.about}</small>
        <Heading>
          {story.title.split('. ')[0]}.<br />
          {story.title.split('. ')[1]}
        </Heading>
        <p>{story.body}</p>
        {!page && (
          <Link className="textLink" href="/about">
            {copy.more}
            <ArrowUpRight />
          </Link>
        )}
      </div>
      <div className="values">
        <div className="values-art" aria-hidden>
          {[0, 1, 2].map((i) => (
            <i key={i} />
          ))}
        </div>
        <small>{copy.mission}</small>
        <h3>{story.mission}</h3>
        <ul>
          {story.values.map((v) => (
            <li key={v}>{v}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
export function Questions() {
  return (
    <section id="faq" className="wrap pad split">
      <h2>{copy.faq}</h2>
      <div>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function Invitation() {
  return (
    <section className="night invitation">
      <div className="wrap pad">
        <h2>
          <span>{campaign.title[0]}</span> <span>{campaign.title[1]}</span>
        </h2>
        <p>{campaign.subtitle}</p>
        <Link href="/#contact" className="btn">
          {campaign.action}
          <ArrowUpRight />
        </Link>
        <div className="lattice" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <i
              key={i}
              style={{ transform: 'translateZ(' + i * 20 + 'px) rotate(' + i * 3 + 'deg)' }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
