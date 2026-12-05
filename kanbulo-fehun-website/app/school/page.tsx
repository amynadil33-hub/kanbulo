import type { Metadata } from 'next'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { DemoNotice, PageHero } from '@/components/site/section'
import { ProductCard } from '@/components/shop/product-card'
import { getPublicProducts, getPublicSchools } from '@/lib/supabase/public-data'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'School Uniforms & Essentials',
  description: 'Shop school uniforms, sportswear, ties, badges, bags and graduation wear by school. Prices in MVR.',
}

type SearchParams = Promise<{ school?: string; category?: string; q?: string; size?: string; instock?: string }>

function buildHref(current: Record<string, string | undefined>, patch: Record<string, string | undefined>) {
  const params = new URLSearchParams()
  Object.entries({ ...current, ...patch }).forEach(([k, v]) => v && params.set(k, v))
  const qs = params.toString()
  return `/school${qs ? `?${qs}` : ''}`
}

export default async function SchoolPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const { school, category, q, size, instock } = params
  const [schoolsResult, productsResult] = await Promise.all([getPublicSchools(), getPublicProducts()])
  const schools = schoolsResult.data
  const products = productsResult.data
  const selectedSchool = schools.find((s) => s.slug === school)

  const allSizes = Array.from(new Set(products.filter((p) => p.division === 'school').flatMap((p) => p.sizes)))
  const categories = Array.from(new Set(products.filter((p) => p.division === 'school').map((p) => p.category)))

  const results = products.filter((p) => {
    if (p.division !== 'school') return false
    if (school && !p.schools.includes(school)) return false
    if (category && p.category !== category) return false
    if (size && !p.sizes.includes(size)) return false
    if (instock && p.stock === 0) return false
    if (q && !`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q.toLowerCase())) return false
    return true
  })

  return (
    <>
      <PageHero
        eyebrow="School Uniforms & Essentials"
        title={selectedSchool ? `Uniforms for ${selectedSchool.name}` : 'Shop by school.'}
        body="Select your child’s school to see exactly what they need — then choose sizes, add to cart and collect or arrange delivery."
      />

      <section aria-labelledby="schools-heading" className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pt-12 md:px-8">
        <h2 id="schools-heading" className="text-xl font-bold">1. Choose your school</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {schools.map((s) => {
            const active = s.slug === school
            return (
              <Link
                key={s.slug}
                href={buildHref(params, { school: active ? undefined : s.slug })}
                aria-pressed={active}
                className={cn(
                  'flex flex-col gap-1 rounded-xl border p-4 transition-colors',
                  active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary',
                )}
              >
                <span className="font-heading font-semibold">{s.name}</span>
                <span className={cn('text-sm', active ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                  {s.island} · {s.colours}
                </span>
              </Link>
            )
          })}
        </div>
        {(!schoolsResult.isLive || !productsResult.isLive) && <DemoNotice>Supabase could not be reached, so the catalogue is showing local fallback data.</DemoNotice>}
      </section>

      <section aria-labelledby="catalogue-heading" className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:px-8 lg:grid-cols-[240px_1fr]">
        <aside className="flex flex-col gap-8" aria-label="Filters">
          <form action="/school" className="relative">
            {school && <input type="hidden" name="school" value={school} />}
            {category && <input type="hidden" name="category" value={category} />}
            <label htmlFor="q" className="sr-only">Search products</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder="Search uniforms"
              className="h-11 w-full rounded-full border border-input bg-card pl-9 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </form>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Category</h3>
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              <li>
                <Link href={buildHref(params, { category: undefined })} className={cn('block rounded-full px-3 py-1.5 text-sm lg:rounded-md', !category ? 'bg-secondary font-semibold' : 'text-muted-foreground hover:text-foreground')}>
                  All
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c}>
                  <Link href={buildHref(params, { category: c })} className={cn('block rounded-full px-3 py-1.5 text-sm lg:rounded-md', category === c ? 'bg-secondary font-semibold' : 'text-muted-foreground hover:text-foreground')}>
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Size</h3>
            <div className="flex flex-wrap gap-2">
              {allSizes.map((s) => (
                <Link
                  key={s}
                  href={buildHref(params, { size: size === s ? undefined : s })}
                  className={cn('rounded-md border px-2.5 py-1 text-xs font-medium', size === s ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary')}
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>

          <Link
            href={buildHref(params, { instock: instock ? undefined : '1' })}
            className="flex items-center gap-2 text-sm"
            aria-pressed={Boolean(instock)}
          >
            <span className={cn('flex size-4 items-center justify-center rounded border', instock ? 'border-primary bg-primary' : 'border-input')} aria-hidden />
            In stock only
          </Link>
        </aside>

        <div className="flex flex-col gap-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="catalogue-heading" className="text-xl font-bold">2. Choose items</h2>
            <p className="text-sm text-muted-foreground" aria-live="polite">{results.length} products</p>
          </div>
          {results.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-border p-10">
              <p className="font-semibold">No products match these filters.</p>
              <Link href="/school" className="text-sm font-semibold text-primary">Clear all filters</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
              {results.map((p) => (
                <ProductCard key={p.slug} product={p} school={school} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
