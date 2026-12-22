import type { Metadata } from 'next'
import { hero } from '@/data/site'
export const origin = new URL(
  process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : 'http://localhost:3000'),
).origin
export function meta(name: string, path: string, description = hero.intro): Metadata {
  const title = name + ' | WebSpaced'
  const images = [origin + '/share.png']
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'WebSpaced', images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
export function structured(data: object) {
  return {
    __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c'),
  }
}
