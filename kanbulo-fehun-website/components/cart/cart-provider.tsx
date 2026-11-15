'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export type CartItem = {
  slug: string
  name: string
  price: number
  image: string
  size: string
  colour: string
  quantity: number
}

type CartContextValue = {
  items: CartItem[]
  count: number
  subtotal: number
  add: (item: CartItem) => void
  update: (key: string, quantity: number) => void
  remove: (key: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'kanbulo-cart'
export const MAX_QTY = 20

export const itemKey = (i: Pick<CartItem, 'slug' | 'size' | 'colour'>) => `${i.slug}|${i.size}|${i.colour}`

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) setItems(JSON.parse(raw))
    } catch {}
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items, hydrated])

  const add = useCallback((item: CartItem) => {
    setItems((prev) => {
      const key = itemKey(item)
      const existing = prev.find((p) => itemKey(p) === key)
      if (existing) {
        return prev.map((p) =>
          itemKey(p) === key ? { ...p, quantity: Math.min(MAX_QTY, p.quantity + item.quantity) } : p,
        )
      }
      return [...prev, { ...item, quantity: Math.min(MAX_QTY, item.quantity) }]
    })
  }, [])

  const update = useCallback((key: string, quantity: number) => {
    setItems((prev) =>
      prev.map((p) => (itemKey(p) === key ? { ...p, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : p)),
    )
  }, [])

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((p) => itemKey(p) !== key)), [])
  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((n, i) => n + i.quantity, 0),
      subtotal: items.reduce((n, i) => n + i.quantity * i.price, 0),
      add,
      update,
      remove,
      clear,
    }),
    [items, add, update, remove, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
