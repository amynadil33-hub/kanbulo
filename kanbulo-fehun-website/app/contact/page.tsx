import type { Metadata } from 'next'
import { Mail, MessageCircle, Phone } from 'lucide-react'
import { PageHero } from '@/components/site/section'
import { QuoteForm } from '@/components/forms/quote-form'
import { brand } from '@/lib/data'

export const metadata: Metadata = { title: 'Contact & Request a Quote', description: 'Request a corporate, hospitality or bulk uniform quotation from Kan’bulo Fehun.' }

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams
  return (
    <>
      <PageHero eyebrow="Contact & Quote" title="Tell us what you need." body="Share your organisation details, quantities and specifications. Attach your logo or reference images and we’ll prepare a tailored quotation." />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:px-8 lg:grid-cols-[1fr_360px]">
        <QuoteForm defaultCategory={type} />
        <aside className="flex flex-col gap-4">
          <h2 className="text-xl font-bold">Prefer to talk?</h2>
          <a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-xl bg-primary p-5 font-semibold text-primary-foreground">
            <MessageCircle className="size-5" aria-hidden /> Chat on WhatsApp
          </a>
          <a href={`tel:${brand.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 rounded-xl border border-border p-5">
            <Phone className="size-5 text-primary" aria-hidden /> {brand.phone}
          </a>
          <a href={`mailto:${brand.email}`} className="flex items-center gap-3 rounded-xl border border-border p-5">
            <Mail className="size-5 text-primary" aria-hidden /> {brand.email}
          </a>
          <p className="text-xs text-muted-foreground">Contact details shown are placeholders until updated in the admin portal.</p>
        </aside>
      </div>
    </>
  )
}
