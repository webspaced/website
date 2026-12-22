import Link from 'next/link'
import { copy } from '@/data/site'
export default function Missing() {
  return (
    <div className="inner">
      <div className="article wrap pad">
        <small>404</small>
        <h1>{copy.missing}</h1>
        <Link className="btn" href="/">
          Back home
        </Link>
      </div>
    </div>
  )
}
