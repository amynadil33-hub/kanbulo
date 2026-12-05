import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { AddToCart } from '@/components/shop/add-to-cart'
import { formatMVR, stockLabel } from '@/lib/data'
import { getPublicProduct, getPublicSchools } from '@/lib/supabase/public-data'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const { data: product } = await getPublicProduct(slug)
  return product ? { title: product.name, description: product.description } : {}
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ school?: string }>
}) {
  const { slug } = await params
  const { school } = await searchParams
  const [{ data: product }, { data: schools }] = await Promise.all([getPublicProduct(slug), getPublicSchools()])
  if (!product) notFound()

  const stock = stockLabel(product.stock)
  const linkedSchools = schools.filter((s) => product.schools.includes(s.slug))

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 md:px-8 md:py-14">
      <Link href={school ? `/school?school=${school}` : '/school'} className="inline-flex w-fit items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden /> Back to catalogue
      </Link>
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-secondary">
          <Image src={product.image} alt={product.name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">{product.category}</p>
            <h1 className="text-balance text-3xl font-bold md:text-4xl">{product.name}</h1>
            <p className="text-2xl font-semibold text-primary">{formatMVR(product.price)}</p>
            <p className="text-sm font-medium text-muted-foreground">{stock.label}</p>
          </div>
          <p className="text-pretty leading-relaxed text-muted-foreground">{product.description}</p>
          <AddToCart product={product} />
          <div className="flex flex-col gap-2 border-t border-border pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Available for</h2>
            <ul className="flex flex-wrap gap-2">
              {linkedSchools.map((s) => (
                <li key={s.slug} className="rounded-full bg-secondary px-3 py-1 text-sm">{s.name}</li>
              ))}
            </ul>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Unsure about sizing? Visit any of our locations for a free fitting, or read our{' '}
            <Link href="/journal/school-uniform-sizing-guide" className="font-semibold text-primary underline-offset-4 hover:underline">sizing guide</Link>.
          </p>
        </div>
      </div>
    </div>
  )
}
