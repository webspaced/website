import { notFound } from 'next/navigation'
import { legal } from '@/data/site'
import { meta } from '@/lib/seo'
type Props = { params: Promise<{ legal: string }> }
export const generateStaticParams = () => Object.keys(legal).map((legal) => ({ legal }))
function lookup(key: string): string[] {
  return Object.hasOwn(legal, key) ? legal[key as keyof typeof legal] : notFound()
}
export async function generateMetadata({ params }: Props) {
  const key = (await params).legal
  return meta(lookup(key)[0], '/' + key, lookup(key)[1])
}
export default async function Page({ params }: Props) {
  const [title, ...paragraphs] = lookup((await params).legal)
  return (
    <div className="inner">
      <article className="wrap pad article">
        <h1>{title}</h1>
        {paragraphs.map((p: string) => (
          <p key={p}>{p}</p>
        ))}
      </article>
    </div>
  )
}
