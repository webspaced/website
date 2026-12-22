'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Social } from '@/components/ui/Social'
import { contact } from '@/data/site'
import { enquiry, type Enquiry } from '@/lib/schema'

async function submit(data: object) {
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    return res.ok && (await res.json()).ok === true
  } catch {
    return false
  }
}
export function Newsletter() {
  const [state, set] = useState('')
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        const form = e.currentTarget
        set('busy')
        const sent = await submit({ ...Object.fromEntries(new FormData(form)), kind: 'newsletter' })
        if (sent) form.reset()
        set(sent ? 'done' : 'error')
      }}
    >
      <input hidden tabIndex={-1} autoComplete="off" name="website" />
      <div className="news">
        <input
          aria-label="Newsletter email"
          id="news"
          type="email"
          required
          name="email"
          placeholder="Email address"
        />
        <button aria-label="Subscribe" disabled={state === 'busy'}>
          <ArrowRight />
        </button>
      </div>
      <span role="status">
        {state === 'done'
          ? contact.subscribed
          : state === 'error'
            ? contact.failure
            : state === 'busy'
              ? '…'
              : ''}
      </span>
    </form>
  )
}
export function Contact({ page = false }) {
  const Heading = page ? 'h1' : 'h2'
  const [status, set] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Enquiry>({ resolver: zodResolver(enquiry), mode: 'onChange' })
  return (
    <section id="contact" className="wrap pad split">
      <div>
        <small>Contact</small>
        <Heading>
          {contact.title[0]}
          <br />
          <span>{contact.title[1]}</span>
        </Heading>
        <p>{contact.intro}</p>
        <address>
          {contact.email && <a href={'mailto:' + contact.email}>{contact.email}</a>}
          {contact.phones.map((phone) => (
            <a key={phone} href={'tel:' + phone.replace(/[^+\d]/g, '')}>
              {phone}
            </a>
          ))}
          <span>{contact.location}</span>
          <span>{contact.hours}</span>
        </address>
        <Social />
      </div>
      <form
        aria-busy={isSubmitting}
        className="fields"
        onChange={() => set('')}
        noValidate
        onSubmit={handleSubmit(async (values: Enquiry) => {
          set('')
          if (await submit(values)) {
            reset()
            set('done')
          } else set('error')
        })}
      >
        <input hidden tabIndex={-1} autoComplete="off" {...register('website')} />
        {(Object.keys(contact.fields) as (keyof typeof contact.fields)[]).map((key) => {
          const props = {
            ...register(key),
            id: 'field-' + key,
            autoComplete: (
              { name: 'name', email: 'email', company: 'organization', phone: 'tel' } as Record<
                string,
                string
              >
            )[key],
            'aria-invalid': !!errors[key],
            'aria-describedby': 'error-' + key,
            required: !['phone', 'company'].includes(key),
          }
          return (
            <div className={key === 'details' || key === 'budget' ? 'wide' : ''} key={key}>
              <label htmlFor={props.id}>
                {contact.fields[key]}
                {['company', 'phone'].includes(key) && <em> ({contact.optional})</em>}
              </label>
              {key === 'service' || key === 'engagement' || key === 'budget' ? (
                <select {...props} defaultValue="">
                  <option value="" disabled>
                    {contact.choose}
                  </option>
                  {contact.options[key].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              ) : key === 'details' ? (
                <textarea {...props} rows={3} />
              ) : (
                <input
                  {...props}
                  type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'}
                />
              )}
              <span id={'error-' + key} aria-live="polite">
                {errors[key]?.message}
              </span>
            </div>
          )
        })}
        <button className="btn wide" disabled={isSubmitting}>
          {isSubmitting ? contact.busy : contact.send}
          <ArrowRight />
        </button>
        {status === 'done' && (
          <div role="status" className="wide success">
            <CheckCircle2 />
            {contact.success}
          </div>
        )}
        {status === 'error' && (
          <div className="wide error" role="alert">
            {contact.failure}
          </div>
        )}
      </form>
    </section>
  )
}
