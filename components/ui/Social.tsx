import { contact } from '@/data/site'
export function Social() {
  return (
    <div className="social">
      {Object.entries(contact.socials)
        .filter(([, url]) => url)
        .map(([key, url]) => (
          <a key={key} href={url}>
            {key}
          </a>
        ))}
    </div>
  )
}
