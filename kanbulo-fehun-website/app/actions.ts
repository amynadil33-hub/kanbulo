'use server'

import { getProduct } from '@/lib/data'

const MAX_LINE_QTY = 20
const MAX_ORDER_QTY = 60
const MAX_FILE_BYTES = 5 * 1024 * 1024
const ALLOWED_FILE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf']

export type ActionResult = { ok: true; reference: string; demo: boolean } | { ok: false; error: string }

function reference(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`
}

function text(form: FormData, key: string, max = 500) {
  const value = form.get(key)
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function validateFile(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) return null
  if (file.size > MAX_FILE_BYTES) return 'Files must be 5 MB or smaller.'
  if (!ALLOWED_FILE_TYPES.includes(file.type)) return 'Upload a PNG, JPG, WEBP or PDF file.'
  return null
}

export async function submitOrder(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const name = text(form, 'name', 120)
  const phone = text(form, 'phone', 30)
  const email = text(form, 'email', 160)
  const fulfilment = text(form, 'fulfilment', 20)
  if (!name || !phone) return { ok: false, error: 'Please provide your name and phone number.' }

  let lines: { slug: string; size: string; colour: string; quantity: number }[]
  try {
    lines = JSON.parse(text(form, 'items', 10000))
  } catch {
    return { ok: false, error: 'Your cart could not be read. Please try again.' }
  }
  if (!Array.isArray(lines) || lines.length === 0) return { ok: false, error: 'Your cart is empty.' }

  let total = 0
  let totalQty = 0
  for (const line of lines) {
    const product = getProduct(String(line.slug))
    const qty = Number(line.quantity)
    if (!product) return { ok: false, error: 'One of the items is no longer available.' }
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_LINE_QTY) return { ok: false, error: 'Invalid quantity in cart.' }
    if (!product.sizes.includes(String(line.size))) return { ok: false, error: `Invalid size for ${product.name}.` }
    if (qty > product.stock) return { ok: false, error: `Not enough stock for ${product.name}.` }
    totalQty += qty
    total += product.price * qty
  }
  if (totalQty > MAX_ORDER_QTY) return { ok: false, error: `Orders are limited to ${MAX_ORDER_QTY} items. Contact us for bulk orders.` }

  const fileError = validateFile(form.get('slip'))
  if (fileError) return { ok: false, error: fileError }

  // Supabase: insert into `orders` + `order_items` (status 'pending_payment') and upload slip to
  // the private `payment-slips` bucket. See /supabase/migrations. Until connected, nothing is stored.
  void email
  void fulfilment
  void total

  return { ok: true, reference: reference('KB'), demo: true }
}

export async function submitQuote(_: ActionResult | null, form: FormData): Promise<ActionResult> {
  const organisation = text(form, 'organisation', 160)
  const contact = text(form, 'contact', 120)
  const phone = text(form, 'phone', 30)
  const email = text(form, 'email', 160)
  const category = text(form, 'category', 80)
  const quantity = Number(text(form, 'quantity', 10))

  if (!organisation || !contact || !phone) return { ok: false, error: 'Organisation, contact name and phone are required.' }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please enter a valid email.' }
  if (!category) return { ok: false, error: 'Please choose a uniform category.' }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) return { ok: false, error: 'Please enter an estimated quantity.' }

  for (const file of form.getAll('files').slice(0, 5)) {
    const err = validateFile(file)
    if (err) return { ok: false, error: err }
  }

  // Supabase: insert into `quote_requests` and upload files to the private `quote-attachments` bucket.
  return { ok: true, reference: reference('QT'), demo: true }
}
