import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PageHero } from '@/components/site/section'
import { QuoteBand } from '@/components/home/home-sections'
import { hospitalityCategories } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Hospitality, Retail & Professional Workwear',
  description: 'Chef jackets, resort, café, retail, healthcare and housekeeping uniforms made in the Maldives.',
}

export default function HospitalityPage() {
  return (
    <>
      <PageHero
        eyebrow="Hospitality & Workwear"
        title="Workwear that looks good on shift eight."
        body="Restaurants, resorts, shops and clinics trust uniforms that stay comfortable in heat and humidity, and look sharp in front of every guest."
      >
        <Link href="/contact?type=hospitality" className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground">
          Request a workwear quote <ArrowRight className="size-4" aria-hidden />
        </Link>
      </PageHero>
      <section className="mx-auto grid max-w-7xl gap-x-6 gap-y-12 px-4 py-20 sm:grid-cols-2 md:px-8 lg:grid-cols-3">
        {hospitalityCategories.map((c) => (
          <article key={c.title} className="flex flex-col gap-4">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
              <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
            </div>
            <h2 className="text-xl font-bold">{c.title}</h2>
            <p className="leading-relaxed text-muted-foreground">{c.body}</p>
          </article>
        ))}
      </section>
      <QuoteBand />
    </>
  )
}
