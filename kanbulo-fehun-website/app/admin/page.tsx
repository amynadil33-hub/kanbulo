import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { logoutAdmin, updateOrderStatus, updateQuoteStatus } from '@/app/admin/actions'
import { formatMVR } from '@/lib/data'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

const sections = ['Dashboard', 'Orders', 'Quotes', 'Products', 'Schools', 'Projects', 'Locations', 'Journal'] as const
const manageLinks = [
  ['categories', 'Edit categories'],
  ['schools', 'Edit schools'],
  ['products', 'Edit products'],
  ['projects', 'Edit projects'],
  ['locations', 'Edit locations'],
  ['posts', 'Edit journal'],
  ['site-content', 'Edit site content'],
] as const
const orderStatuses = ['pending_payment', 'payment_submitted', 'verified', 'ready', 'completed', 'cancelled']
const quoteStatuses = ['new', 'in_review', 'quoted', 'won', 'closed']

type OrderRow = {
  id: string
  reference: string
  customer_name: string
  phone: string
  email: string | null
  fulfilment: string
  total: number
  status: string
  payment_slip_path: string | null
  created_at: string
  order_items: { id: string; product_name: string; size: string; colour: string; unit_price: number; quantity: number }[]
  paymentSlipUrl?: string | null
}

type QuoteRow = {
  id: string
  reference: string
  organisation: string
  contact_name: string
  phone: string
  email: string | null
  category: string
  quantity: number
  delivery_date: string | null
  specifications: string | null
  attachment_paths: string[]
  status: string
  created_at: string
  attachmentUrls?: { name: string; url: string }[]
}

type ProductRow = {
  id: string
  name: string
  base_price: number
  is_active: boolean
  product_variants: { size: string; stock: number }[]
}

function label(value: string) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function dateTime(value: string) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Indian/Maldives' }).format(new Date(value))
}

function SetupRequired() {
  return (
    <div className="mx-auto flex min-h-svh max-w-2xl items-center px-4 py-16">
      <div className="w-full rounded-2xl border border-border bg-card p-8">
        <h1 className="text-3xl font-bold">Supabase setup required</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">The admin dashboard is protected and will become available after the database keys are added to Vercel.</p>
        <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>Run <code className="font-mono">supabase/migrations/0001_init.sql</code> in the Supabase SQL Editor.</li>
          <li>Create the approved admin user in Supabase Authentication.</li>
          <li>Add the Supabase URL, publishable key, secret key and <code className="font-mono">ADMIN_EMAILS</code> in Vercel.</li>
          <li>Redeploy the project.</li>
        </ol>
        <Link href="/" className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Return to website</Link>
      </div>
    </div>
  )
}

export default async function AdminPage() {
  if (!isSupabaseConfigured()) return <SetupRequired />

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/admin/login')

  const { data: adminUser } = await supabase.from('admin_users').select('role').eq('user_id', user.id).maybeSingle()
  if (!adminUser) {
    return (
      <div className="mx-auto flex min-h-svh max-w-lg items-center px-4">
        <div className="w-full rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-2xl font-bold">Admin access required</h1>
          <p className="mt-3 text-muted-foreground">{user.email} is signed in but does not have an admin role.</p>
          <form action={logoutAdmin}><button className="mt-6 rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Sign out</button></form>
        </div>
      </div>
    )
  }

  const [ordersResult, quotesResult, productsResult, schoolsResult, projectsResult, locationsResult, postsResult] = await Promise.all([
    supabase.from('orders').select('id,reference,customer_name,phone,email,fulfilment,total,status,payment_slip_path,created_at,order_items(id,product_name,size,colour,unit_price,quantity)').order('created_at', { ascending: false }).limit(100),
    supabase.from('quote_requests').select('id,reference,organisation,contact_name,phone,email,category,quantity,delivery_date,specifications,attachment_paths,status,created_at').order('created_at', { ascending: false }).limit(100),
    supabase.from('products').select('id,name,base_price,is_active,product_variants(size,stock)').order('name'),
    supabase.from('schools').select('id,name,island,is_active').order('name'),
    supabase.from('projects').select('id,title,is_published').order('title'),
    supabase.from('locations').select('id,name,island').order('sort_order'),
    supabase.from('posts').select('id,title,published_at').order('published_at', { ascending: false, nullsFirst: false }),
  ])

  const queryError = [ordersResult, quotesResult, productsResult, schoolsResult, projectsResult, locationsResult, postsResult].find((result) => result.error)?.error
  const orders = (ordersResult.data || []) as OrderRow[]
  const quotes = (quotesResult.data || []) as QuoteRow[]
  const products = (productsResult.data || []) as ProductRow[]
  const schools = schoolsResult.data || []
  const projects = projectsResult.data || []
  const locations = locationsResult.data || []
  const posts = postsResult.data || []

  await Promise.all(orders.map(async (order) => {
    if (!order.payment_slip_path) return
    const { data } = await supabase.storage.from('payment-slips').createSignedUrl(order.payment_slip_path, 600)
    order.paymentSlipUrl = data?.signedUrl || null
  }))

  await Promise.all(quotes.map(async (quote) => {
    quote.attachmentUrls = (await Promise.all((quote.attachment_paths || []).map(async (path) => {
      const { data } = await supabase.storage.from('quote-attachments').createSignedUrl(path, 600)
      return data?.signedUrl ? { name: path.split('/').at(-1) || 'Attachment', url: data.signedUrl } : null
    }))).filter((item): item is { name: string; url: string } => Boolean(item))
  }))

  const pendingOrders = orders.filter((order) => !['completed', 'cancelled'].includes(order.status)).length
  const openQuotes = quotes.filter((quote) => !['won', 'closed'].includes(quote.status)).length

  return (
    <div className="flex min-h-svh flex-col bg-secondary/50 md:flex-row">
      <aside className="flex flex-col gap-6 bg-ink p-6 text-ink-foreground md:sticky md:top-0 md:h-svh md:w-64">
        <Link href="/" className="rounded-lg bg-background p-2"><Image src="/brand/kanbulo-logo.png" alt="Kan’bulo Fehun" width={160} height={50} className="h-9 w-auto" /></Link>
        <nav aria-label="Admin" className="flex-1">
          <ul className="flex flex-wrap gap-1 md:flex-col">
            {sections.map((section, index) => <li key={section}><a href={`#${section.toLowerCase()}`} className={`block rounded-md px-3 py-2 text-sm ${index === 0 ? 'bg-primary text-primary-foreground' : 'text-ink-foreground/70 hover:text-ink-foreground'}`}>{section}</a></li>)}
            {manageLinks.map(([resource, title]) => <li key={resource}><Link href={`/admin/manage/${resource}`} className="block rounded-md px-3 py-2 text-sm text-ink-foreground/70 hover:text-ink-foreground">{title}</Link></li>)}
          </ul>
        </nav>
        <div className="text-xs text-ink-foreground/70"><p className="truncate">{user.email}</p><p>{label(adminUser.role)}</p></div>
        <form action={logoutAdmin}><button className="w-full rounded-full border border-ink-foreground/30 px-4 py-2 text-sm font-semibold">Sign out</button></form>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-8 p-4 md:p-10">
        <div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Live administration</p><h1 className="mt-1 text-3xl font-bold">Dashboard</h1></div>
        {queryError && <div role="alert" className="rounded-xl border border-destructive/30 bg-card p-4 text-sm text-destructive">Supabase query failed: {queryError.message}. Confirm the migration has been run.</div>}

        <section id="dashboard" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[["Pending orders", String(pendingOrders)], ["Open quotes", String(openQuotes)], ["Products", String(products.length)], ["Schools", String(schools.length)]].map(([itemLabel, value]) => <div key={itemLabel} className="rounded-xl bg-card p-5 shadow-sm"><p className="text-sm text-muted-foreground">{itemLabel}</p><p className="font-heading text-3xl font-bold">{value}</p></div>)}
        </section>

        <section id="orders" className="flex flex-col gap-4 rounded-xl bg-card p-5 md:p-6">
          <div><h2 className="text-xl font-bold">Retail orders</h2><p className="text-sm text-muted-foreground">Live checkout requests and payment verification.</p></div>
          {orders.length === 0 && <p className="rounded-lg bg-secondary p-4 text-sm text-muted-foreground">No orders have been submitted yet.</p>}
          {orders.map((order) => (
            <article key={order.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-col justify-between gap-4 lg:flex-row">
                <div><p className="font-heading text-lg font-bold">{order.reference} · {order.customer_name}</p><p className="text-sm text-muted-foreground">{dateTime(order.created_at)} · {order.phone}{order.email ? ` · ${order.email}` : ''}</p><p className="mt-1 text-sm">{label(order.fulfilment)} · <strong>{formatMVR(Number(order.total))}</strong></p></div>
                <form action={updateOrderStatus.bind(null, order.id)} className="flex items-center gap-2"><select name="status" defaultValue={order.status} className="h-10 rounded-lg border border-border bg-background px-3 text-sm">{orderStatuses.map((status) => <option key={status} value={status}>{label(status)}</option>)}</select><button className="h-10 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">Save</button></form>
              </div>
              <ul className="mt-4 space-y-1 border-t border-border pt-3 text-sm">{order.order_items.map((item) => <li key={item.id}>{item.product_name} — {item.size}, {item.colour} × {item.quantity}</li>)}</ul>
              {order.paymentSlipUrl && <a href={order.paymentSlipUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm font-semibold text-primary underline">View payment slip</a>}
            </article>
          ))}
        </section>

        <section id="quotes" className="flex flex-col gap-4 rounded-xl bg-card p-5 md:p-6">
          <div><h2 className="text-xl font-bold">Corporate quotations</h2><p className="text-sm text-muted-foreground">Live quote enquiries and private attachments.</p></div>
          {quotes.length === 0 && <p className="rounded-lg bg-secondary p-4 text-sm text-muted-foreground">No quote requests have been submitted yet.</p>}
          {quotes.map((quote) => (
            <article key={quote.id} className="rounded-xl border border-border p-4">
              <div className="flex flex-col justify-between gap-4 lg:flex-row">
                <div><p className="font-heading text-lg font-bold">{quote.reference} · {quote.organisation}</p><p className="text-sm text-muted-foreground">{dateTime(quote.created_at)} · {quote.contact_name} · {quote.phone}{quote.email ? ` · ${quote.email}` : ''}</p><p className="mt-1 text-sm">{quote.category} · Quantity {quote.quantity}{quote.delivery_date ? ` · Required ${quote.delivery_date}` : ''}</p></div>
                <form action={updateQuoteStatus.bind(null, quote.id)} className="flex items-center gap-2"><select name="status" defaultValue={quote.status} className="h-10 rounded-lg border border-border bg-background px-3 text-sm">{quoteStatuses.map((status) => <option key={status} value={status}>{label(status)}</option>)}</select><button className="h-10 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">Save</button></form>
              </div>
              {quote.specifications && <p className="mt-4 whitespace-pre-wrap border-t border-border pt-3 text-sm leading-relaxed">{quote.specifications}</p>}
              {quote.attachmentUrls && quote.attachmentUrls.length > 0 && <div className="mt-3 flex flex-wrap gap-3">{quote.attachmentUrls.map((file) => <a key={file.url} href={file.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary underline">{file.name}</a>)}</div>}
            </article>
          ))}
        </section>

        <section id="products" className="flex flex-col gap-4 rounded-xl bg-card p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Products & stock</h2><Link href="/admin/manage/products" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Manage products</Link></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-muted-foreground"><tr className="border-b border-border"><th className="py-2 font-medium">Product</th><th className="py-2 font-medium">Price</th><th className="py-2 font-medium">Variants</th><th className="py-2 font-medium">Stock</th><th className="py-2 font-medium">Status</th></tr></thead><tbody>{products.map((product) => <tr key={product.id} className="border-b border-border"><td className="py-2.5 font-medium">{product.name}</td><td>{formatMVR(Number(product.base_price))}</td><td>{product.product_variants.length}</td><td>{product.product_variants.reduce((sum, variant) => sum + variant.stock, 0)}</td><td>{product.is_active ? 'Active' : 'Hidden'}</td></tr>)}</tbody></table></div>
          {products.length === 0 && <p className="text-sm text-muted-foreground">No Supabase products yet.</p>}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {[
            ['schools', 'Schools', schools.map((item) => `${item.name}${item.island ? ` — ${item.island}` : ''}`)],
            ['projects', 'Projects', projects.map((item) => `${item.title}${item.is_published ? '' : ' — Draft'}`)],
            ['locations', 'Locations', locations.map((item) => `${item.name} — ${item.island}`)],
            ['journal', 'Journal', posts.map((item) => `${item.title}${item.published_at ? '' : ' — Draft'}`)],
          ].map(([id, title, items]) => <div key={id as string} id={id as string} className="flex flex-col gap-3 rounded-xl bg-card p-6"><h2 className="text-lg font-bold">{title}</h2>{(items as string[]).length ? <ul className="space-y-1.5 text-sm text-muted-foreground">{(items as string[]).map((item) => <li key={item}>{item}</li>)}</ul> : <p className="text-sm text-muted-foreground">No records yet.</p>}</div>)}
        </section>

        <section className="rounded-xl bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold">Website content editor</h2><p className="text-sm text-muted-foreground">Create and edit categories, schools, projects, locations, journal posts and structured page content.</p></div><Link href="/admin/manage/site-content" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Manage content</Link></div>
        </section>
      </div>
    </div>
  )
}
