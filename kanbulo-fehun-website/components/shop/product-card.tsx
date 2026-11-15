import Image from 'next/image'
import Link from 'next/link'
import { formatMVR, stockLabel, type Product } from '@/lib/data'
import { cn } from '@/lib/utils'

export function ProductCard({ product, school }: { product: Product; school?: string }) {
  const stock = stockLabel(product.stock)
  const href = `/school/${product.slug}${school ? `?school=${school}` : ''}`
  return (
    <Link href={href} className="group flex flex-col gap-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-secondary">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span
          className={cn(
            'absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold',
            stock.tone === 'in' && 'bg-card text-foreground',
            stock.tone === 'low' && 'bg-accent text-accent-foreground',
            stock.tone === 'out' && 'bg-ink text-ink-foreground',
          )}
        >
          {stock.label}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{product.category}</p>
        <h3 className="font-heading text-base font-semibold leading-snug group-hover:text-primary">{product.name}</h3>
        <p className="font-semibold text-primary">{formatMVR(product.price)}</p>
      </div>
    </Link>
  )
}
