import Link from 'next/link'
import { notFound } from 'next/navigation'
import { posts } from '@/data/posts'
import { copy, features } from '@/data/site'
import { meta } from '@/lib/seo'
export const metadata = { ...meta(copy.blog, '/blog'), robots: { index: false } }
export default function Blog() {
  if (!features.blog) notFound()
  return (
    <div className="inner">
      <div className="wrap pad article">
        <h1>{copy.blog}</h1>
        {posts.map((p) => (
          <Link className="textLink" key={p.slug} href={'/blog/' + p.slug}>
            PLACEHOLDER · {p.title} →
          </Link>
        ))}
      </div>
    </div>
  )
}
