import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { formatMVR, locations, posts, products, projects, schools, stockLabel } from '@/lib/data'

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } }

const sections = ['Dashboard', 'Orders', 'Quotes', 'Products', 'Schools', 'Projects', 'Locations', 'Journal', 'Site content'] as const

export default function AdminPage() {
  return (
    <div className="flex min-h-svh flex-col bg-secondary/50 md:flex-row">
      <aside className="flex flex-col gap-6 bg-ink p-6 text-ink-foreground md:w-64">
        <Link href="/" className="rounded-lg bg-background p-2">
          <Image src="/brand/kanbulo-logo.png" alt="Kan’bulo Fehun" width={160} height={50} className="h-9 w-auto" />
        </Link>
        <nav aria-label="Admin">
          <ul className="flex flex-wrap gap-1 md:flex-col">
            {sections.map((s, i) => (
              <li key={s}>
                <a href={`#${s.toLowerCase().replace(' ', '-')}`} className={`block rounded-md px-3 py-2 text-sm ${i === 0 ? 'bg-primary text-primary-foreground' : 'text-ink-foreground/70 hover:text-ink-foreground'}`}>
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col gap-8 p-6 md:p-10">
        <div className="rounded-xl border border-dashed border-accent bg-accent/10 p-4 text-sm leading-relaxed">
          <p className="font-semibold">Admin preview — demo data, read-only</p>
          <p>Connect Supabase and run the migrations in <code className="font-mono">/supabase</code> to enable admin sign-in, role-based access and live orders, quotes and content management.</p>
        </div>

        <section id="dashboard" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Pending orders', '0'],
            ['Open quotes', '0'],
            ['Products', String(products.length)],
            ['Schools', String(schools.length)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-card p-5">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="font-heading text-3xl font-bold">{value}</p>
            </div>
          ))}
        </section>

        <section id="orders" className="flex flex-col gap-3 rounded-xl bg-card p-6">
          <h2 className="text-lg font-bold">Retail orders & payment verification</h2>
          <p className="text-sm text-muted-foreground">No orders recorded yet. Orders submitted at checkout appear here with their payment slip, ready to mark as verified, ready for collection or delivered.</p>
        </section>

        <section id="quotes" className="flex flex-col gap-3 rounded-xl bg-card p-6">
          <h2 className="text-lg font-bold">Corporate quotations</h2>
          <p className="text-sm text-muted-foreground">No enquiries yet. Each enquiry shows organisation details, attachments for download and a status: new, quoted, won or closed.</p>
        </section>

        <section id="products" className="flex flex-col gap-4 rounded-xl bg-card p-6">
          <h2 className="text-lg font-bold">Products & stock</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="py-2 font-medium">Product</th>
                  <th className="py-2 font-medium">Category</th>
                  <th className="py-2 font-medium">Price</th>
                  <th className="py-2 font-medium">Sizes</th>
                  <th className="py-2 font-medium">Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.slug} className="border-b border-border">
                    <td className="py-2.5 font-medium">{p.name}</td>
                    <td className="py-2.5">{p.category}</td>
                    <td className="py-2.5">{formatMVR(p.price)}</td>
                    <td className="py-2.5">{p.sizes.length}</td>
                    <td className="py-2.5">{stockLabel(p.stock).label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {[
            ['schools', 'Schools', schools.map((s) => s.name)],
            ['projects', 'Projects', projects.map((p) => p.title)],
            ['locations', 'Locations', locations.map((l) => l.name)],
            ['journal', 'Journal', posts.map((p) => p.title)],
          ].map(([id, title, list]) => (
            <div key={id as string} id={id as string} className="flex flex-col gap-3 rounded-xl bg-card p-6">
              <h2 className="text-lg font-bold">{title}</h2>
              <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                {(list as string[]).map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
          ))}
        </section>

        <section id="site-content" className="flex flex-col gap-3 rounded-xl bg-card p-6">
          <h2 className="text-lg font-bold">Site content (CMS)</h2>
          <p className="text-sm text-muted-foreground">Page text, banners, photographs and section visibility are stored in the <code className="font-mono">site_content</code> table and editable here once connected.</p>
        </section>
      </div>
    </div>
  )
}
