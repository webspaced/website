import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { notFound } from 'next/navigation'
import { posts } from '@/data/posts'
import { features } from '@/data/site'
import { meta } from '@/lib/seo'
type Props = { params: Promise<{ slug: string }> }
export const generateStaticParams = () =>
  features.blog ? posts.map(({ slug }) => ({ slug })) : []
function lookup(slug: string) {
  if (!features.blog) notFound()
  return posts.find((p) => p.slug === slug) ?? notFound()
}
export async function generateMetadata({ params }: Props) {
  const post = lookup((await params).slug)
  return { ...meta(post.title, '/blog/' + post.slug), robots: { index: false } }
}
export default async function Post({ params }: Props) {
  const post = lookup((await params).slug)
  const source = await readFile(join(process.cwd(), 'data', post.slug + '.mdx'), 'utf8')
  return (
    <div className="inner">
      <article className="wrap pad article">
        <small>PLACEHOLDER</small>
        <h1>{post.title}</h1>
        <MDXRemote source={source} />
      </article>
    </div>
  )
}
