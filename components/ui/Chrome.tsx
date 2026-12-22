'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, ArrowUp, Sun, Moon, Menu, X, MessageCircle } from 'lucide-react'
import { nav, hero, contact, services, copy, features } from '@/data/site'
import { Newsletter } from '@/components/sections/Contact'
import { useMotionEffects } from '@/hooks/useMotionEffects'

export function Logo() {
  return (
    <Link href="/#home" aria-label="WebSpaced home" className="logo">
      <Image src="/logo.png" alt="WebSpaced" width={800} height={200} unoptimized />
    </Link>
  )
}
import { Social } from './Social'
const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN
const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP
function analytics() {
  if (!domain || document.getElementById('analytics')) return
  const script = document.createElement('script')
  script.id = 'analytics'
  script.defer = true
  script.dataset.domain = domain
  script.src = 'https://plausible.io/js/script.js'
  document.head.append(script)
}
export function Chrome() {
  const path = usePathname()
  const [active, setActive] = useState('')

  const [ask, setAsk] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)
  useMotionEffects(path)
  useEffect(() => {
    function update() {
      document.documentElement.classList.toggle('scrolled', window.scrollY > 8)
      const ids = nav.filter(
        (n) =>
          (document.getElementById(n.toLowerCase())?.getBoundingClientRect().top ?? Infinity) <
          innerHeight * 0.4,
      )
      setActive(
        path === '/'
          ? ids.sort(
              (a, b) =>
                document.getElementById(b.toLowerCase())!.getBoundingClientRect().top -
                document.getElementById(a.toLowerCase())!.getBoundingClientRect().top,
            )[0] || 'Home'
          : nav.find((n) => path.startsWith('/' + n.toLowerCase())) || '',
      )
    }
    const id = requestAnimationFrame(update)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('scroll', update)
    }
  }, [path])
  useEffect(() => {
    try {
      if (localStorage.theme === 'dark') document.documentElement.dataset.theme = 'dark'
      if (domain) {
        if (localStorage.analytics === 'yes') analytics()
        else if (!localStorage.analytics) requestAnimationFrame(() => setAsk(true))
      }
    } catch {}
    function preferences() {
      setAsk(true)
    }
    window.addEventListener('preferences', preferences)
    return () => window.removeEventListener('preferences', preferences)
  }, [])

  function choose(allow: boolean) {
    setAsk(false)
    try {
      localStorage.analytics = allow ? 'yes' : 'no'
    } catch {}
    if (allow) analytics()
    else if (document.getElementById('analytics')) location.reload()
  }
  const links = nav.map((n) => (
    <Link
      key={n}
      aria-current={active === n ? 'location' : undefined}
      onClick={() => menu.current?.close()}
      href={'/#' + n.toLowerCase()}
    >
      {n}
    </Link>
  ))
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <Logo />
          <nav aria-label="Main">{links}</nav>
          <div className="controls">
            <Link className="btn consult" href="/#contact">
              {hero.consult}
              <ArrowUpRight />
            </Link>
            <button
              className="burger"
              aria-haspopup="dialog"
              aria-label="Open navigation"
              onClick={() => menu.current?.showModal()}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog ref={menu} aria-label="Navigation">
        <button aria-label="Close navigation" onClick={() => menu.current?.close()}>
          <X />
        </button>
        <nav>{links}</nav>
      </dialog>
      {ask && (
        <aside className="consent">
          {copy.consent}
          <div>
            <button className="btn" onClick={() => choose(true)}>
              {copy.accept}
            </button>
            <button onClick={() => choose(false)}>{copy.decline}</button>
          </div>
        </aside>
      )}
      {whatsapp && (
        <a
          className="chat"
          aria-label="WhatsApp"
          href={'https://wa.me/' + whatsapp.replace(/\D/g, '')}
        >
          <MessageCircle />
        </a>
      )}
    </>
  )
}

export function Footer() {
  return (
    <footer className="night">
      <div className="wrap">
        <div className="foot">
          <div>
            <Logo />
            <p>{hero.title.join(' ')}</p>
            <Social />
          </div>
          <div>
            {nav.map((n) => (
              <Link key={n} href={'/#' + n.toLowerCase()}>
                {n}
              </Link>
            ))}
            {features.blog && <Link href="/blog">{copy.blog}</Link>}
          </div>
          <div>
            {services.map((s) => (
              <Link key={s.slug} href={'/services/' + s.slug}>
                {s.title}
              </Link>
            ))}
            <Link href="/about#faq">FAQ</Link>
          </div>
          <div>
            <Link href="/contact">
              {copy.contact} <ArrowUpRight />
            </Link>
            {contact.email && <a href={'mailto:' + contact.email}>{contact.email}</a>}
            {contact.phones.map((phone) => (
              <a key={phone} href={'tel:' + phone.replace(/[^+\d]/g, '')}>
                {phone}
              </a>
            ))}
            <span>{contact.location}</span>
            <span>{contact.hours}</span>
            <details>
              <summary>{contact.subscribe}</summary>
              <Newsletter />
            </details>
          </div>
        </div>
        <div className="bottom">
          <span>{copy.footer}</span>
          <Link href="/privacy-policy">{copy.privacy}</Link>
          <Link href="/terms">{copy.terms}</Link>
          {domain && (
            <button onClick={() => window.dispatchEvent(new Event('preferences'))}>Cookies</button>
          )}
          <button
            aria-label="Toggle color theme"
            className="mode"
            onClick={() => {
              const root = document.documentElement
              root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
              try {
                localStorage.theme = root.dataset.theme
              } catch {}
            }}
          >
            <Moon />
            <Sun />
          </button>
          <a href="#top" aria-label="Back to top">
            <ArrowUp />
          </a>
        </div>
      </div>
    </footer>
  )
}
