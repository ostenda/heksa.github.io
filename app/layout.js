import '../styles/globals.css'

// TODO: confirm the production domain. Set NEXT_PUBLIC_SITE_URL in the
// environment to override the placeholder below (used for canonical URLs,
// Open Graph, robots.txt and sitemap.xml).
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://ksheksa.pl'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'KS HEKSA - Klub Tenisa Stołowego',
  description:
    'Klub Tenisa Stołowego HEKSA – dołącz do naszej społeczności graczy i odkryj świat tenisa stołowego.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'pl_PL',
    url: '/',
    siteName: 'KS HEKSA',
    title: 'KS HEKSA - Klub Tenisa Stołowego',
    description:
      'Klub Tenisa Stołowego HEKSA – dołącz do naszej społeczności graczy i odkryj świat tenisa stołowego.',
    images: [
      {
        url: '/img/image1.jpg',
        width: 1600,
        height: 900,
        alt: 'KS HEKSA – Klub Tenisa Stołowego',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'KS HEKSA - Klub Tenisa Stołowego',
    description:
      'Klub Tenisa Stołowego HEKSA – dołącz do naszej społeczności graczy i odkryj świat tenisa stołowego.',
    images: ['/img/image1.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  )
}
