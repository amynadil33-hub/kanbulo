import type { Metadata } from 'next'
import Image from 'next/image'
import { PageHero } from '@/components/site/section'
import { brand } from '@/lib/data'

export const metadata: Metadata = {
  title: 'Our Craft',
  description: 'Tailoring, industrial sewing, Ricoma embroidery, fabric selection and quality finishing at Kan’bulo Fehun.',
}

const stages = [
  { title: 'Fabric selection', body: 'We choose breathable, colour-fast and easy-care fabrics suited to island heat and daily washing.', image: '/images/school-activity-uniforms.png', alt: 'School activity polo shirts in teal, lime green and red' },
  { title: 'Cutting & tailoring', body: 'Our tailoring team cuts patterns and sews on industrial machines, from individual fittings to large runs.', image: '/images/tailor.jpg', alt: 'Kanbulo tailor sewing black uniform trousers on an industrial machine' },
  { title: 'Ricoma embroidery', body: 'Logos and badges are digitised and stitched in-house on multi-head embroidery machines.', image: '/images/embroidery.jpg', alt: 'Multi-head Ricoma embroidery machines in the Kanbulo workshop' },
  { title: 'Finishing & quality', body: 'Every garment is inspected, trimmed, pressed and packed by hand before it leaves our workshop.', image: '/images/graduation.jpg', alt: 'Graduates wearing finished navy gowns and blue satin stoles' },
]

export default function CraftPage() {
  return (
    <>
      <PageHero eyebrow="Our Craft" title={brand.philosophy} body="A look inside how Kan’bulo uniforms are made — the people, machinery and checks behind every garment." />
      <div className="mx-auto flex max-w-7xl flex-col gap-20 px-4 py-20 md:px-8 md:gap-28">
        {stages.map((s, i) => (
          <section key={s.title} className="grid gap-10 md:grid-cols-2 md:items-center">
            <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl ${i % 2 ? 'md:order-2' : ''}`}>
              <Image src={s.image} alt={s.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col gap-4">
              <span className="stitch block h-0.5 w-16" aria-hidden />
              <h2 className="text-balance text-3xl font-bold md:text-4xl">{s.title}</h2>
              <p className="max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">{s.body}</p>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
