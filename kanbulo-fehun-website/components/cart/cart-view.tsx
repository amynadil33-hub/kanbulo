'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useActionState, useEffect } from 'react'
import { CheckCircle2, Minus, Plus, Trash2 } from 'lucide-react'
import { submitOrder, type ActionResult } from '@/app/actions'
import { itemKey, useCart } from '@/components/cart/cart-provider'
import { Field, inputClass } from '@/components/forms/field'
import { formatMVR } from '@/lib/data'

export function CartView() {
  const { items, subtotal, update, remove, clear } = useCart()
  const [state, action, pending] = useActionState<ActionResult | null, FormData>(submitOrder, null)

  useEffect(() => {
    if (state?.ok) clear()
  }, [state, clear])

  if (state?.ok) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-4 py-24 text-center">
        <CheckCircle2 className="size-12 text-primary" aria-hidden />
        <h1 className="text-3xl font-bold">Order request received</h1>
        <p className="leading-relaxed text-muted-foreground">
          Your reference is <span className="font-semibold text-foreground">{state.reference}</span>. Our team will verify your payment slip and confirm your order by phone.
        </p>
        {state.demo && (
          <p className="rounded-lg border border-dashed border-accent bg-accent/10 px-4 py-3 text-sm">
            Demo mode: this order was validated but not stored. Connect Supabase to record orders in the admin portal.
          </p>
        )}
        <Link href="/school" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Continue shopping</Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <p className="text-muted-foreground">Choose your school and add uniforms to get started.</p>
        <Link href="/school" className="rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground">Shop by school</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 md:px-8 lg:grid-cols-[1fr_420px]">
      <section aria-labelledby="cart-heading" className="flex flex-col gap-6">
        <h1 id="cart-heading" className="text-3xl font-bold md:text-4xl">Your cart</h1>
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {items.map((item) => {
            const key = itemKey(item)
            return (
              <li key={key} className="flex gap-4 py-5">
                <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-secondary">
                  <Image src={item.image} alt="" fill sizes="96px" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-heading font-semibold">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Size {item.size} · {item.colour}</p>
                    </div>
                    <p className="font-semibold">{formatMVR(item.price * item.quantity)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 items-center rounded-full border border-border">
                      <button type="button" aria-label={`Decrease quantity of ${item.name}`} onClick={() => update(key, item.quantity - 1)} className="flex size-9 items-center justify-center">
                        <Minus className="size-3.5" aria-hidden />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                      <button type="button" aria-label={`Increase quantity of ${item.name}`} onClick={() => update(key, item.quantity + 1)} className="flex size-9 items-center justify-center">
                        <Plus className="size-3.5" aria-hidden />
                      </button>
                    </div>
                    <button type="button" onClick={() => remove(key)} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive">
                      <Trash2 className="size-4" aria-hidden /> Remove
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        <div className="flex justify-between text-lg">
          <span>Subtotal</span>
          <span className="font-bold">{formatMVR(subtotal)}</span>
        </div>
      </section>

      <section aria-labelledby="checkout-heading" className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6">
        <h2 id="checkout-heading" className="text-2xl font-bold">Checkout</h2>
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="items" value={JSON.stringify(items.map(({ slug, size, colour, quantity }) => ({ slug, size, colour, quantity })))} />
          <Field label="Parent / guardian name" htmlFor="name">
            <input id="name" name="name" required autoComplete="name" className={inputClass} />
          </Field>
          <Field label="Phone" htmlFor="phone">
            <input id="phone" name="phone" type="tel" required autoComplete="tel" className={inputClass} />
          </Field>
          <Field label="Email (optional)" htmlFor="email">
            <input id="email" name="email" type="email" autoComplete="email" className={inputClass} />
          </Field>
          <Field label="Fulfilment" htmlFor="fulfilment">
            <select id="fulfilment" name="fulfilment" className={inputClass} defaultValue="pickup">
              <option value="pickup">Collect from store</option>
              <option value="delivery">Delivery (Malé & Hulhumalé)</option>
            </select>
          </Field>

          <div className="flex flex-col gap-2 rounded-xl bg-secondary p-4 text-sm leading-relaxed">
            <p className="font-semibold">Pay by bank transfer</p>
            <p className="text-muted-foreground">
              Transfer {formatMVR(subtotal)} to our account and upload the slip below. Bank details are shared by our team on confirmation. Online BML card payments are coming soon.
            </p>
          </div>

          <Field label="Payment slip (PNG, JPG or PDF, max 5 MB)" htmlFor="slip">
            <input id="slip" name="slip" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-primary-foreground" />
          </Field>

          {state && !state.ok && <p role="alert" className="text-sm font-medium text-destructive">{state.error}</p>}

          <button type="submit" disabled={pending} className="h-12 rounded-full bg-primary font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50">
            {pending ? 'Submitting…' : 'Place order request'}
          </button>
          <p className="text-xs leading-relaxed text-muted-foreground">Orders are confirmed after our team verifies your payment.</p>
        </form>
      </section>
    </div>
  )
}
