import type { Metadata } from 'next'
import Image from 'next/image'
import { Eyebrow, PageHero } from '@/components/site/section'
import { brand } from '@/lib/data'

export const metadata: Metadata = { title: 'About Us', description: `Kan’bulo Fehun was founded in ${brand.founded} by ${brand.founder}. Learn our story, mission and vision.` }

const pillars = [
  { title: 'Mission', body: 'To provide schools, organisations and businesses across the Maldives with well-made uniforms that represent them with pride.' },
  { title: 'Vision', body: 'To be the trusted Maldivian destination for uniforms and professional workwear, combining local craftsmanship with modern convenience.' },
  { title: 'Quality philosophy', body: `${brand.philosophy} Every garment is made to be worn every day, and to look like it matters.` },
]

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow={`Since ${brand.founded}`} title="A Maldivian uniform house, made to represent." />
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:grid-cols-2 md:items-center md:px-8">
        <div className="flex flex-col gap-5">
          <Eyebrow>Our history</Eyebrow>
          <p className="text-pretty text-xl leading-relaxed">
            Kan’bulo Fehun was founded in {brand.founded} by {brand.founder}. What began as a tailoring business has evolved into a uniform manufacturer and apparel retailer serving students, institutions and businesses.
          </p>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Today our work spans school uniforms and student essentials, corporate and institutional uniforms, and hospitality and professional workwear — supported by in-house tailoring and embroidery, and stores across Hulhumalé, Malé and Kulhudhuffushi.
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <Image src="/images/storefront.jpg" alt="Kanbulo uniform store exterior" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 md:grid-cols-3 md:px-8">
          {pillars.map((p) => (
            <div key={p.title} className="flex flex-col gap-3 border-t border-primary-foreground/30 pt-5">
              <h2 className="text-2xl font-bold">{p.title}</h2>
              <p className="leading-relaxed text-primary-foreground/80">{p.body}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-20 md:px-8">
        <Eyebrow>Looking ahead</Eyebrow>
        <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
          We are building a modern digital platform so parents can shop by school from anywhere in the Maldives, and organisations can request and track bulk uniform orders with ease — with Dhivehi language support to come.
        </p>
      </section>
    </>
  )
}
