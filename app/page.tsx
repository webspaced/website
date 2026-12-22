import {
  Hero,
  Approach,
  Services,
  Details,
  About,
  Questions,
  Invitation,
} from '@/components/sections/Home'
import { Contact } from '@/components/sections/Contact'
import { meta } from '@/lib/seo'
export const metadata = meta('Websites, apps and AI automation', '/')
export default function Home() {
  return (
    <>
      <Hero />
      <Approach />
      <Services />
      <Details />
      <About />
      <Questions />
      <Invitation />
      <Contact />
    </>
  )
}
