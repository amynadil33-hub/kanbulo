import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { PageHero } from '@/components/site/section'
import { getPublicPosts } from '@/lib/supabase/public-data'

export const metadata: Metadata = { title: 'Journal', description: 'School uniform guides, textile care, company news and Maldivian craftsmanship.' }
export const dynamic = 'force-dynamic'

export default async function JournalPage() {
  const { data: posts } = await getPublicPosts()
  return (
    <>
      <PageHero eyebrow="Journal" title="Guides, care and craft." />
      <div className="mx-auto grid max-w-7xl gap-x-6 gap-y-12 px-4 py-14 sm:grid-cols-2 md:px-8 lg:grid-cols-3">
        {posts.map((p) => (
          <Link key={p.slug} href={`/journal/${p.slug}`} className="group flex flex-col gap-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
              <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">{p.category}</p>
            <h2 className="text-xl font-bold group-hover:text-primary">{p.title}</h2>
            <p className="leading-relaxed text-muted-foreground">{p.excerpt}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
