import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { formatMVR } from '@/lib/data'
import { createSupabaseAdminClient } from '@/lib/supabase/admin'
import { getPublicProducts } from '@/lib/supabase/public-data'

export const runtime = 'nodejs'
export const maxDuration = 30

const RECIPIENT = process.env.FORM_TO_EMAIL || 'kanbulowear@gmail.com'
const MAX_LINE_QTY = 20
const MAX_ORDER_QTY = 60
// Vercel Functions cap request bodies at roughly 4.5 MB, so keep the complete upload below that limit.
const MAX_TOTAL_FILE_BYTES = 4 * 1024 * 1024
const ALLOWED_FILE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf']

type MailAttachment = { filename: string; content: Buffer; contentType: string }
type OrderItemInsert = { product_name: string; size: string; colour: string; unit_price: number; quantity: number }

function reference(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`
}

function text(form: FormData, key: string, max = 500) {
  const value = form.get(key)
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[character]!)
}

function row(label: string, value: string) {
  return `<tr><th align="left" style="padding:8px 12px;border-bottom:1px solid #e5e7eb">${escapeHtml(label)}</th><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb">${escapeHtml(value || '—')}</td></tr>`
}

function emailDocument(title: string, referenceNumber: string, rows: string, note?: string) {
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#17202a"><div style="max-width:680px;margin:auto"><h1 style="font-size:24px">${escapeHtml(title)}</h1><p>Reference: <strong>${escapeHtml(referenceNumber)}</strong></p><table style="width:100%;border-collapse:collapse">${rows}</table>${note ? `<h2 style="font-size:18px;margin-top:24px">Details</h2><p style="white-space:pre-wrap">${escapeHtml(note)}</p>` : ''}<p style="margin-top:24px;color:#6b7280;font-size:12px">Sent from the Kan’bulo website.</p></div></body></html>`
}

function validateEmail(value: string) {
  return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

async function attachments(files: FormDataEntryValue[]): Promise<{ values: MailAttachment[] } | { error: string }> {
  const validFiles = files.filter((file): file is File => file instanceof File && file.size > 0)
  const totalSize = validFiles.reduce((total, file) => total + file.size, 0)

  if (totalSize > MAX_TOTAL_FILE_BYTES) {
    return { error: 'Attachments must be 4 MB or smaller in total.' }
  }
  for (const file of validFiles) {
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return { error: 'Upload only PNG, JPG, WEBP or PDF files.' }
    }
  }

  return {
    values: await Promise.all(validFiles.map(async (file): Promise<MailAttachment> => ({
      filename: file.name.slice(0, 180),
      content: Buffer.from(await file.arrayBuffer()),
      contentType: file.type,
    }))),
  }
}

async function sendEmail(input: { subject: string; html: string; replyTo?: string; attachments?: MailAttachment[] }) {
  const gmailUser = process.env.GMAIL_USER || RECIPIENT
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '')
  if (!gmailAppPassword) throw new Error('GMAIL_APP_PASSWORD is not configured')
  if (!validateEmail(gmailUser) || !gmailUser) throw new Error('GMAIL_USER is invalid')

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: gmailUser,
      pass: gmailAppPassword,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  })

  await transporter.sendMail({
    from: `"Kan'bulo Website" <${gmailUser}>`,
    to: RECIPIENT,
    replyTo: input.replyTo || undefined,
    subject: input.subject,
    html: input.html,
    attachments: input.attachments,
  })
}

function safeFilename(filename: string) {
  return filename.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120) || 'upload'
}

async function uploadFiles(bucket: 'quote-attachments' | 'payment-slips', referenceNumber: string, files: MailAttachment[]) {
  const supabase = createSupabaseAdminClient()
  const paths: string[] = []

  try {
    for (const file of files) {
      const path = `${referenceNumber}/${crypto.randomUUID()}-${safeFilename(file.filename)}`
      const { error } = await supabase.storage.from(bucket).upload(path, file.content, {
        contentType: file.contentType,
        upsert: false,
      })
      if (error) throw error
      paths.push(path)
    }
    return paths
  } catch (error) {
    if (paths.length) await supabase.storage.from(bucket).remove(paths)
    throw error
  }
}

async function removeFiles(bucket: 'quote-attachments' | 'payment-slips', paths: string[]) {
  if (!paths.length) return
  const supabase = createSupabaseAdminClient()
  await supabase.storage.from(bucket).remove(paths)
}

async function handleQuote(form: FormData) {
  const organisation = text(form, 'organisation', 160)
  const contact = text(form, 'contact', 120)
  const phone = text(form, 'phone', 30)
  const email = text(form, 'email', 160)
  const category = text(form, 'category', 80)
  const quantityText = text(form, 'quantity', 10)
  const quantity = Number(quantityText)
  const deliveryDate = text(form, 'deliveryDate', 20)
  const specs = text(form, 'specs', 5000)

  if (!organisation || !contact || !phone) return { error: 'Organisation, contact name and phone are required.' }
  if (!validateEmail(email)) return { error: 'Please enter a valid email.' }
  if (!category) return { error: 'Please choose a uniform category.' }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) return { error: 'Please enter an estimated quantity.' }

  const fileResult = await attachments(form.getAll('files').slice(0, 5))
  if (!('values' in fileResult)) return { error: fileResult.error }

  const referenceNumber = reference('QT')
  const supabase = createSupabaseAdminClient()
  const attachmentPaths = await uploadFiles('quote-attachments', referenceNumber, fileResult.values)
  const { error: saveError } = await supabase.from('quote_requests').insert({
    reference: referenceNumber,
    organisation,
    contact_name: contact,
    phone,
    email: email || null,
    category,
    quantity,
    delivery_date: deliveryDate || null,
    specifications: specs || null,
    attachment_paths: attachmentPaths,
    status: 'new',
  })
  if (saveError) {
    await removeFiles('quote-attachments', attachmentPaths)
    throw saveError
  }

  const rows = [
    row('Organisation', organisation),
    row('Contact name', contact),
    row('Phone', phone),
    row('Email', email),
    row('Uniform category', category),
    row('Estimated quantity', quantityText),
    row('Required delivery date', deliveryDate),
    row('Attachments', fileResult.values.map((file) => file.filename).join(', ')),
  ].join('')

  try {
    await sendEmail({
      subject: `[${referenceNumber}] New quote request from ${organisation}`,
      html: emailDocument('New quote request', referenceNumber, rows, specs),
      replyTo: email,
      attachments: fileResult.values,
    })
  } catch (error) {
    // The enquiry is already safe in Supabase; do not ask the customer to submit it twice.
    console.error('Quote saved, but the notification email failed:', error)
  }

  return { reference: referenceNumber }
}

async function handleOrder(form: FormData) {
  const name = text(form, 'name', 120)
  const phone = text(form, 'phone', 30)
  const email = text(form, 'email', 160)
  const fulfilment = text(form, 'fulfilment', 20)

  if (!name || !phone) return { error: 'Please provide your name and phone number.' }
  if (!validateEmail(email)) return { error: 'Please enter a valid email.' }
  if (!['pickup', 'delivery'].includes(fulfilment)) return { error: 'Please choose a fulfilment option.' }

  let lines: { slug: string; size: string; colour: string; quantity: number }[]
  try {
    lines = JSON.parse(text(form, 'items', 10000))
  } catch {
    return { error: 'Your cart could not be read. Please try again.' }
  }
  if (!Array.isArray(lines) || lines.length === 0) return { error: 'Your cart is empty.' }

  let total = 0
  let totalQty = 0
  const itemDescriptions: string[] = []
  const orderItems: OrderItemInsert[] = []
  const { data: storeProducts } = await getPublicProducts()
  for (const line of lines) {
    const product = storeProducts.find((item) => item.slug === String(line.slug))
    const quantity = Number(line.quantity)
    if (!product) return { error: 'One of the items is no longer available.' }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_LINE_QTY) return { error: 'Invalid quantity in cart.' }
    if (!product.sizes.includes(String(line.size)) || !product.colours.includes(String(line.colour))) return { error: `Invalid option for ${product.name}.` }
    if (quantity > product.stock) return { error: `Not enough stock for ${product.name}.` }
    totalQty += quantity
    total += product.price * quantity
    itemDescriptions.push(`${product.name} — Size ${line.size}, ${line.colour} × ${quantity} (${formatMVR(product.price * quantity)})`)
    orderItems.push({
      product_name: product.name,
      size: String(line.size),
      colour: String(line.colour),
      unit_price: product.price,
      quantity,
    })
  }
  if (totalQty > MAX_ORDER_QTY) return { error: `Orders are limited to ${MAX_ORDER_QTY} items. Contact us for bulk orders.` }

  const fileResult = await attachments([form.get('slip')].filter((value): value is FormDataEntryValue => value !== null))
  if (!('values' in fileResult)) return { error: fileResult.error }

  const referenceNumber = reference('KB')
  const supabase = createSupabaseAdminClient()
  const uploadedSlipPaths = await uploadFiles('payment-slips', referenceNumber, fileResult.values)
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      reference: referenceNumber,
      customer_name: name,
      phone,
      email: email || null,
      fulfilment,
      total,
      status: uploadedSlipPaths.length ? 'payment_submitted' : 'pending_payment',
      payment_method: 'bank_transfer',
      payment_slip_path: uploadedSlipPaths[0] || null,
    })
    .select('id')
    .single()

  if (orderError || !order) {
    await removeFiles('payment-slips', uploadedSlipPaths)
    throw orderError || new Error('Order could not be created')
  }

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItems.map((item) => ({ ...item, order_id: order.id })))
  if (itemsError) {
    await supabase.from('orders').delete().eq('id', order.id)
    await removeFiles('payment-slips', uploadedSlipPaths)
    throw itemsError
  }

  const rows = [
    row('Customer', name),
    row('Phone', phone),
    row('Email', email),
    row('Fulfilment', fulfilment === 'delivery' ? 'Delivery (Malé & Hulhumalé)' : 'Collect from store'),
    row('Total quantity', String(totalQty)),
    row('Total', formatMVR(total)),
    row('Payment slip', fileResult.values[0]?.filename || 'Not attached'),
  ].join('')

  try {
    await sendEmail({
      subject: `[${referenceNumber}] New order request from ${name}`,
      html: emailDocument('New order request', referenceNumber, rows, itemDescriptions.join('\n')),
      replyTo: email,
      attachments: fileResult.values,
    })
  } catch (error) {
    console.error('Order saved, but the notification email failed:', error)
  }

  return { reference: referenceNumber }
}

export async function POST(request: Request) {
  try {
    const form = await request.formData()
    // Invisible honeypot: real users never fill this field.
    if (text(form, 'website', 200)) return NextResponse.json({ ok: true, reference: reference('OK') })

    const formType = text(form, 'formType', 20)
    const result = formType === 'quote'
      ? await handleQuote(form)
      : formType === 'order'
        ? await handleOrder(form)
        : { error: 'Unknown form type.' }

    if ('error' in result) return NextResponse.json({ ok: false, error: result.error }, { status: 400 })
    return NextResponse.json({ ok: true, reference: result.reference })
  } catch (error) {
    console.error('Form submission failed:', error)
    return NextResponse.json(
      { ok: false, error: 'We could not send your request right now. Please call or email us instead.' },
      { status: 500 },
    )
  }
}
