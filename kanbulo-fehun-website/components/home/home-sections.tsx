import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, MapPin } from 'lucide-react'
import { Eyebrow } from '@/components/site/section'
import { ProductCard } from '@/components/shop/product-card'
import { brand } from '@/lib/data'
import { getPublicLocations, getPublicProducts } from '@/lib/supabase/public-data'

export async function FeaturedProducts() {
  const { data: products } = await getPublicProducts()
  const featured = products.filter((p) => p.stock > 0).slice(0, 4)
  return (
    <section className="bg-secondary/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-20 md:px-8 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="flex flex-col gap-4">
            <Eyebrow>Back-to-school</Eyebrow>
            <h2 className="text-balance text-3xl font-bold md:text-5xl">Everything for the school year.</h2>
          </div>
          <Link href="/school" className="inline-flex items-center gap-2 font-semibold text-primary">
            Shop by school <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </div>
    </section>
  )
}

const capabilities = [
  { title: 'Pattern & tailoring', body: 'Our tailoring team cuts and sews uniforms in-house, from single fittings to institutional runs.' },
  { title: 'Ricoma embroidery', body: 'Multi-head embroidery machines stitch logos and badges with consistent, durable detail.' },
  { title: 'Fabric selection', body: 'Breathable, easy-care fabrics chosen for heat, humidity and daily wear.' },
  { title: 'Finishing & quality', body: 'Every garment is checked, pressed and packed by hand before delivery.' },
]

export function Craft() {
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:grid-cols-2 md:items-center md:px-8 md:py-28">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl md:aspect-square">
        <Image src="/images/tailor.jpg" alt="Kanbulo tailor sewing black uniform trousers on an industrial machine" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <Eyebrow>Manufacturing capability</Eyebrow>
          <h2 className="text-balance text-3xl font-bold md:text-5xl">Stitched in the Maldives, by people who care.</h2>
          <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
            {brand.philosophy} It guides every cut, seam and stitch — whether we are making one shirt or outfitting an entire organisation.
          </p>
        </div>
        <dl className="grid gap-6 sm:grid-cols-2">
          {capabilities.map((c) => (
            <div key={c.title} className="flex flex-col gap-2 border-t border-border pt-4">
              <dt className="font-heading font-bold">{c.title}</dt>
              <dd className="leading-relaxed text-muted-foreground">{c.body}</dd>
            </div>
          ))}
        </dl>
        <Link href="/craft" className="inline-flex w-fit items-center gap-2 font-semibold text-primary">
          See our craft <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  )
}

export function Story() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 py-24 text-center md:px-8 md:py-32">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Our story since {brand.founded}</p>
        <blockquote className="text-balance font-heading text-3xl font-semibold leading-tight md:text-5xl">
          A uniform is more than clothing. It is how a student, a team and an organisation choose to be seen.
        </blockquote>
        <p className="max-w-2xl text-pretty leading-relaxed text-primary-foreground/80">
          Founded by {brand.founder} in {brand.founded}, Kan’bulo Fehun has grown from a tailoring business into a Maldivian
          uniform manufacturer and retailer serving schools, institutions and businesses.
        </p>
        <Link href="/about" className="rounded-full bg-primary-foreground px-6 py-3 font-semibold text-primary">
          Read our story
        </Link>
      </div>
    </section>
  )
}

export async function LocationsStrip() {
  const { data: locations } = await getPublicLocations()
  const islands = Array.from(new Set(locations.map((l) => l.island)))
  return (
    <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 md:grid-cols-2 md:items-center md:px-8 md:py-28">
      <div className="flex flex-col gap-6">
        <Eyebrow>Visit us</Eyebrow>
        <h2 className="text-balance text-3xl font-bold md:text-5xl">{locations.length} location{locations.length === 1 ? '' : 's'} across {islands.length ? islands.join(', ').replace(/, ([^,]*)$/, ' and $1') : 'the Maldives'}.</h2>
        <ul className="flex flex-col">
          {locations.map((l) => (
            <li key={l.id} className="flex items-center gap-3 border-b border-border py-3">
              <MapPin className="size-4 text-primary" aria-hidden />
              <span className="font-medium">{l.name}</span>
            </li>
          ))}
        </ul>
        <Link href="/locations" className="inline-flex w-fit items-center gap-2 font-semibold text-primary">
          Find a store <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
        <Image src="/images/storefront.jpg" alt="Kanbulo uniform store exterior with its purple storefront sign" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
      </div>
    </section>
  )
}

export function QuoteBand() {
  return (
    <section className="bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 md:flex-row md:items-center md:px-8">
        <div className="flex flex-col gap-3">
          <h2 className="text-balance text-3xl font-bold md:text-4xl">Outfitting a team or institution?</h2>
          <p className="max-w-xl leading-relaxed text-ink-foreground/70">
            Share your quantities, specifications and logo. Our team will prepare a tailored quotation.
          </p>
        </div>
        <Link href="/contact?type=corporate" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 font-semibold text-accent-foreground">
          Request a quote <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  )
}
