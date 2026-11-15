'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { brand } from '@/lib/data'

const columns = [
  {
    title: 'Shop',
    links: [
      { href: '/school', label: 'School Uniforms' },
      { href: '/school?category=Graduation', label: 'Graduation' },
      { href: '/cart', label: 'Cart & Checkout' },
    ],
  },
  {
    title: 'Business',
    links: [
      { href: '/corporate', label: 'Corporate Uniforms' },
      { href: '/hospitality', label: 'Hospitality & Workwear' },
      { href: '/contact', label: 'Request a Quote' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About Us' },
      { href: '/craft', label: 'Our Craft' },
      { href: '/projects', label: 'Projects' },
      { href: '/locations', label: 'Locations' },
      { href: '/journal', label: 'Journal' },
    ],
  },
]

export function SiteFooter() {
  const pathname = usePathname()
  if (pathname.startsWith('/admin')) return null

  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="feyli-band h-2" aria-hidden />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:grid-cols-5 md:px-8">
        <div className="flex flex-col gap-4 md:col-span-2">
          <p className="font-heading text-3xl font-bold">{brand.tagline}</p>
          <p className="max-w-sm leading-relaxed text-ink-foreground/70">
            Maldivian uniform manufacturer, tailor and apparel retailer since {brand.founded}. {brand.philosophy}
          </p>
          <a
            href={`https://wa.me/${brand.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground"
          >
            Chat on WhatsApp
          </a>
        </div>
        {columns.map((col) => (
          <div key={col.title} className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-accent">{col.title}</h2>
            <ul className="flex flex-col gap-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ink-foreground/80 transition-colors hover:text-ink-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-ink-foreground/60 md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
          <p>Hulhumalé · Malé · Kulhudhuffushi</p>
        </div>
      </div>
    </footer>
  )
}
