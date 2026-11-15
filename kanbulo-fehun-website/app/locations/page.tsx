import type { Metadata } from 'next'
import { Clock, MapPin, Phone } from 'lucide-react'
import { DemoNotice, PageHero } from '@/components/site/section'
import { locations } from '@/lib/data'

export const metadata: Metadata = { title: 'Our Locations', description: 'Kan’bulo Fehun stores in Hulhumalé, Malé and Kulhudhuffushi.' }

export default function LocationsPage() {
  return (
    <>
      <PageHero eyebrow="Our Locations" title="Visit a Kan’bulo store." body="Five locations across Hulhumalé, Malé and Kulhudhuffushi for fittings, collections and enquiries." />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 md:px-8">
        <DemoNotice>Addresses and phone numbers are placeholders. Each location is managed individually in the admin portal.</DemoNotice>
        <ul className="grid gap-6 md:grid-cols-2">
          {locations.map((l) => (
            <li key={l.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
              <iframe
                title={`Map of ${l.name}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(l.mapQuery)}&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-56 w-full border-0"
              />
              <div className="flex flex-col gap-3 p-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">{l.island}</p>
                <h2 className="text-xl font-bold">{l.name}</h2>
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4" aria-hidden />{l.address}</p>
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Phone className="size-4" aria-hidden />{l.phone}</p>
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="size-4" aria-hidden />{l.hours}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
