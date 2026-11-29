import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Eyebrow } from '@/components/site/section'

const divisions = [
  {
    href: '/school',
    title: 'School Uniforms & Essentials',
    body: 'Uniforms, sportswear, ties, badges, bags and graduation — shop by your child’s school.',
    image: '/images/school-activity-uniforms.png',
    alt: 'Teal, lime and red school activity uniform polo shirts',
    cta: 'Shop now',
  },
  {
    href: '/corporate',
    title: 'Corporate & Institutional',
    body: 'Government, office, security and industrial uniforms with in-house embroidery for bulk orders.',
    image: '/images/corporate-uniforms-island-shore.png',
    alt: 'Coordinated navy and blue corporate polo uniforms with branded accessories',
    cta: 'Explore corporate',
  },
  {
    href: '/hospitality',
    title: 'Hospitality & Workwear',
    body: 'Chef jackets, resort, retail, healthcare and housekeeping uniforms built for daily work.',
    image: '/images/crafted-for-every-profession.jpeg',
    alt: 'A tailored professional uniform range for office, healthcare and industrial teams',
    cta: 'Explore workwear',
  },
]

export function Divisions() {
  return (
    <section className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-20 md:px-8 md:py-28">
      <div className="flex flex-col gap-4">
        <Eyebrow>What we make</Eyebrow>
        <h2 className="max-w-2xl text-balance text-3xl font-bold md:text-5xl">Three divisions, one standard of quality.</h2>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {divisions.map((d) => (
          <Link key={d.href} href={d.href} className="group flex flex-col gap-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary">
              <Image src={d.image} alt={d.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover object-right transition-transform duration-700 group-hover:scale-105" />
            </div>
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-2">
                <h3 className="text-xl font-bold">{d.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{d.body}</p>
              </div>
              <span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full border border-border transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="size-5" aria-hidden />
                <span className="sr-only">{d.cta}</span>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
