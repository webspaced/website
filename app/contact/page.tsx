import { Contact } from '@/components/sections/Contact'
import { meta } from '@/lib/seo'
export const metadata = meta('Contact', '/contact')
export default function Page() {
  return (
    <div className="inner">
      <Contact page />
    </div>
  )
}
