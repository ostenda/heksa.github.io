const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://ksheksa.pl'

// Single-page site — in-page anchors (#about, #programs, #schedule, #contact)
// are not separate URLs, so only the root is listed.
export default function sitemap() {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ]
}
