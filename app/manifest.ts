import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'WebSpaced',
    short_name: 'WebSpaced',
    start_url: '/',
    display: 'standalone',
    background_color: '#edf1f6',
    theme_color: '#166b62',
    icons: [
      { src: '/apple.png', sizes: '180x180', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
