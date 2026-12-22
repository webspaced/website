import localFont from 'next/font/local'
import { Chrome, Footer } from '@/components/ui/Chrome'
import { origin, structured } from '@/lib/seo'
import { contact, hero } from '@/data/site'
import '@/styles/globals.css'
import '@/styles/content.css'
import '@/styles/interactive.css'
import '@/styles/story.css'
const inter = localFont({ src: './fonts/inter.woff2', weight: '100 900', variable: '--body' })
const space = localFont({ src: './fonts/space.woff2', weight: '300 700', variable: '--display' })
export const metadata = { metadataBase: new URL(origin), icons: { apple: '/apple.png' } }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable + ' ' + space.variable}>
      <body id="top">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={structured({
            '@graph': [
              {
                '@type': 'Organization',
                '@id': origin + '/#organization',
                name: 'WebSpaced',
                url: origin,
                logo: origin + '/logo.png',
                email: contact.email,
                contactPoint: contact.phones.map((telephone) => ({
                  '@type': 'ContactPoint',
                  telephone: telephone.replace(/[^+\d]/g, ''),
                  contactType: 'customer support',
                  email: contact.email,
                  areaServed: 'IN',
                  availableLanguage: ['English'],
                })),
                slogan: hero.title.join(' '),
              },
              {
                '@type': 'WebSite',
                name: 'WebSpaced',
                url: origin,
                publisher: { '@id': origin + '/#organization' },
              },
            ],
          })}
        />
        <div className="reading-progress" aria-hidden="true" />
        <Chrome />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
