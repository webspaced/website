import { features, services } from '@/data/site'
import { posts } from '@/data/posts'
import { origin } from '@/lib/seo'
export default function sitemap() {
  return [
    '/',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
    ...services.map((s) => '/services/' + s.slug),
    ...(features.blog ? ['/blog', ...posts.map((p) => '/blog/' + p.slug)] : []),
  ].map((path) => ({ url: origin + path }))
}
