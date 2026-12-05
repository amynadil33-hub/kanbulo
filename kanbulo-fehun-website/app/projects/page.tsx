import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { DemoNotice, PageHero } from '@/components/site/section'
import { getPublicProjects } from '@/lib/supabase/public-data'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Our Projects', description: 'School, corporate, hospitality and institutional uniform projects by Kan’bulo Fehun.' }

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams
  const projectsResult = await getPublicProjects()
  const projects = projectsResult.data
  const categories = ['All', ...Array.from(new Set(projects.map((project) => project.category)))]
  const active = category ?? 'All'
  const list = active === 'All' ? projects : projects.filter((p) => p.category === active)

  return (
    <>
      <PageHero eyebrow="Our Projects" title="Uniform programmes, delivered." body="A portfolio of school, corporate and institutional assignments." />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 md:px-8">
        {!projectsResult.isLive && <DemoNotice>Supabase could not be reached, so this page is showing local fallback projects.</DemoNotice>}
        <nav aria-label="Project categories" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c}
              href={c === 'All' ? '/projects' : `/projects?category=${c}`}
              aria-current={active === c ? 'page' : undefined}
              className={cn('rounded-full border px-4 py-2 text-sm font-medium', active === c ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary')}
            >
              {c}
            </Link>
          ))}
        </nav>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <article key={p.slug} className="flex flex-col gap-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-secondary">
                <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">{p.category}</p>
              <h2 className="text-lg font-bold">{p.title}</h2>
              <p className="leading-relaxed text-muted-foreground">{p.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </>
  )
}
