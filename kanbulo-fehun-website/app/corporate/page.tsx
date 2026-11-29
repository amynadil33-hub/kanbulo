import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Eyebrow, PageHero } from '@/components/site/section'
import { QuoteBand } from '@/components/home/home-sections'
import { corporateCategories } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Corporate & Institutional Uniforms',
  description: 'Government, office, security and industrial uniforms with in-house embroidery and printing. Request a bulk quotation.',
}

const steps = [
  { title: 'Consultation', body: 'We discuss your roles, quantities, climate and brand requirements.' },
  { title: 'Sampling', body: 'Fabric swatches and sample garments with your logo applied.' },
  { title: 'Sizing', body: 'Staff measurements taken on-site or from a size schedule.' },
  { title: 'Production', body: 'Tailoring, embroidery and quality checks in our workshop.' },
  { title: 'Delivery', body: 'Garments packed per staff member and delivered on schedule.' },
]

export default function CorporatePage() {
  return (
    <>
      <PageHero
        eyebrow="Corporate Uniforms"
        title="Uniforms that carry your organisation’s identity."
        body="From ministries and offices to security teams and industrial crews, we design, tailor and brand uniforms that look professional and wear well in Maldivian conditions."
      >
        <Link href="/contact?type=corporate" className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground">
          Request a corporate quote <ArrowRight className="size-4" aria-hidden />
        </Link>
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:grid-cols-[1fr_1.2fr] md:px-8">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
          <Image src="/images/profession-uniform-range.jpeg" alt="Tailored suit, medical coat and industrial work shirt from the professional uniform range" fill sizes="(min-width: 768px) 45vw, 100vw" className="object-cover object-right" />
        </div>
        <div className="flex flex-col gap-8">
          <Eyebrow>Industries we serve</Eyebrow>
          <ul className="grid gap-6 sm:grid-cols-2">
            {corporateCategories.map((c) => (
              <li key={c.title} className="flex flex-col gap-2 border-t border-border pt-4">
                <h2 className="text-lg font-bold">{c.title}</h2>
                <p className="leading-relaxed text-muted-foreground">{c.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-secondary/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-20 md:px-8">
          <div className="flex flex-col gap-4">
            <Eyebrow>How bulk orders work</Eyebrow>
            <h2 className="text-balance text-3xl font-bold md:text-5xl">A clear process, from brief to delivery.</h2>
          </div>
          <ol className="grid gap-6 md:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-3 rounded-xl bg-card p-5">
                <span className="font-heading text-sm font-bold text-primary">Step {i + 1}</span>
                <h3 className="font-bold">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 md:grid-cols-2 md:items-center md:px-8">
        <div className="flex flex-col gap-5">
          <Eyebrow>Custom branding</Eyebrow>
          <h2 className="text-balance text-3xl font-bold md:text-4xl">Embroidery and printing, in-house.</h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            Our Ricoma embroidery machines stitch your logo directly onto shirts, polos, jackets and caps — keeping colour and detail consistent across every garment in your order.
          </p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <Image src="/images/embroidery.jpg" alt="Kanbulo multi-head Ricoma embroidery machines in the workshop" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>
      <QuoteBand />
    </>
  )
}
