import { About, Questions, Models } from '@/components/sections/Home'
import { meta } from '@/lib/seo'
export const metadata = meta('About', '/about')
export default function Page() {
  return (
    <div className="inner">
      <About page />
      <Models />
      <Questions />
    </div>
  )
}
