import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { brand } from '@/lib/data'
import { getPublicSiteContent } from '@/lib/supabase/public-data'

export async function Hero() {
  const content = await getPublicSiteContent('home.hero')
  const title = typeof content?.title === 'string' ? content.title : 'Made to Represent.'
  const body = typeof content?.body === 'string' ? content.body : 'From the first day of school to the professional attire representing organisations across the Maldives, Kan’bulo brings craftsmanship, quality and identity into everything it creates.'
  const primaryCta = typeof content?.cta_primary === 'string' ? content.cta_primary : 'Shop School Essentials'
  const secondaryCta = typeof content?.cta_secondary === 'string' ? content.cta_secondary : 'Request Corporate Quote'
  return (
    <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <Image
        src="/images/hero-kanbulo-v2.png"
        alt="Maldivian students and professionals wearing Kanbulo-style school, corporate, restaurant and resort uniforms"
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover object-center opacity-75"
      />
      <div className="absolute inset-0 -z-10 bg-ink/50 md:bg-transparent md:bg-[linear-gradient(90deg,var(--ink)_0%,color-mix(in_oklch,var(--ink)_70%,transparent)_45%,transparent_75%)]" aria-hidden />
      <div className="mx-auto flex min-h-[78svh] max-w-7xl flex-col justify-end gap-8 px-4 pb-16 pt-32 md:justify-center md:px-8 md:pb-24">
        <p className="animate-rise text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          Maldivian uniform makers since {brand.founded}
        </p>
        <h1 className="animate-rise max-w-2xl text-balance text-5xl font-extrabold leading-[1.02] md:text-7xl [animation-delay:120ms]">
          {title}
        </h1>
        <p className="animate-rise max-w-xl text-pretty text-lg leading-relaxed text-ink-foreground/80 [animation-delay:240ms]">
          {body}
        </p>
        <div className="animate-rise flex flex-col gap-3 sm:flex-row [animation-delay:360ms]">
          <Link
            href="/school"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            {primaryCta} <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            href="/contact?type=corporate"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-ink-foreground/40 px-6 py-3.5 font-semibold text-ink-foreground transition-colors hover:bg-ink-foreground/10"
          >
            {secondaryCta}
          </Link>
        </div>
      </div>
      <div className="feyli-band h-2" aria-hidden />
    </section>
  )
}
