import Link from 'next/link'
import { notFound } from 'next/navigation'
import { services, hero } from '@/data/site'
import { meta, origin, structured } from '@/lib/seo'
type Props = { params: Promise<{ slug: string }> }
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }))
function service(slug: string): (typeof services)[number] {
  return services.find((s) => s.slug === slug) ?? notFound()
}
export async function generateMetadata({ params }: Props) {
  const s = service((await params).slug)
  return meta(s.title, '/services/' + s.slug, s.body)
}
export default async function Page({ params }: Props) {
  const s = service((await params).slug)
  return (
    <div className="inner">
      <article className="wrap pad article">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={structured({
            '@type': 'Service',
            name: s.title,
            description: s.body,
            url: origin + '/services/' + s.slug,
            provider: { '@id': origin + '/#organization' },
          })}
        />
        <small>Services</small>
        <h1>{s.title}</h1>
        <p>{s.body}</p>
        <ul>
          {s.features.map((f: string) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <h2>How we embed with your team</h2>
        <p>{s.embed}</p>
        <Link className="btn" href="/contact">
          {hero.start}
        </Link>
      </article>
    </div>
  )
}
