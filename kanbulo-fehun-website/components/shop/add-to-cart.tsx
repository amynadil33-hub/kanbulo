'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import { MAX_QTY, useCart } from '@/components/cart/cart-provider'
import type { Product } from '@/lib/data'
import { cn } from '@/lib/utils'

export function AddToCart({ product }: { product: Product }) {
  const { add } = useCart()
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : '')
  const [colour, setColour] = useState(product.colours[0])
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const outOfStock = product.stock === 0
  const maxQty = Math.min(MAX_QTY, product.stock || 1)

  function handleAdd() {
    if (!size || outOfStock) return
    add({ slug: product.slug, name: product.name, price: product.price, image: product.image, size, colour, quantity })
    setAdded(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold">Size {!size && <span className="font-normal text-muted-foreground">— select one</span>}</legend>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setSize(s); setAdded(false) }}
              aria-pressed={size === s}
              className={cn('min-w-12 rounded-lg border px-3 py-2 text-sm font-medium transition-colors', size === s ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary')}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold">Colour: <span className="font-normal">{colour}</span></legend>
        <div className="flex flex-wrap gap-2">
          {product.colours.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => { setColour(c); setAdded(false) }}
              aria-pressed={colour === c}
              className={cn('rounded-full border px-3 py-1.5 text-sm transition-colors', colour === c ? 'border-primary bg-secondary font-semibold' : 'border-border hover:border-primary')}
            >
              {c}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex h-12 items-center rounded-full border border-border">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="flex size-12 items-center justify-center">
            <Minus className="size-4" aria-hidden />
          </button>
          <span className="w-8 text-center font-semibold" aria-live="polite">{quantity}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} className="flex size-12 items-center justify-center">
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!size || outOfStock}
          className="h-12 flex-1 rounded-full bg-primary px-6 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {outOfStock ? 'Out of stock' : size ? 'Add to cart' : 'Select a size'}
        </button>
      </div>

      {added && (
        <p role="status" className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-3 text-sm">
          <Check className="size-4 text-primary" aria-hidden /> Added to cart.
          <Link href="/cart" className="ml-auto font-semibold text-primary">View cart</Link>
        </p>
      )}
    </div>
  )
}
