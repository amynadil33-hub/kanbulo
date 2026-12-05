import type { Metadata } from 'next'
import { MapPin, Phone } from 'lucide-react'
import { PageHero } from '@/components/site/section'
import { getPublicLocations } from '@/lib/supabase/public-data'

export const metadata: Metadata = { title: 'Our Locations', description: 'Kan’bulo Fehun stores in Hulhumalé, Malé and Kulhudhuffushi.' }
export const dynamic = 'force-dynamic'

export default async function LocationsPage() {
  const { data: locations } = await getPublicLocations()
  return (
    <>
      <PageHero eyebrow="Our Locations" title="Visit a Kan’bulo store." body={`${locations.length} location${locations.length === 1 ? '' : 's'} for fittings, collections and enquiries.`} />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 md:px-8">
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
                <a href={`tel:${l.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"><Phone className="size-4" aria-hidden />{l.phone}</a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
